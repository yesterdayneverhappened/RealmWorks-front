/** Long arrays are kept as [hi0, lo0, hi1, lo1, ...] so unpacking stays in 32-bit math. */
export class NbtLongArray {
  constructor(readonly words: Uint32Array) {}

  get length() {
    return this.words.length / 2;
  }
}

export type NbtValue =
  | number
  | bigint
  | string
  | Int8Array
  | Int32Array
  | NbtLongArray
  | NbtValue[]
  | NbtCompound;

export interface NbtCompound {
  [key: string]: NbtValue;
}

export const TAG = {
  end: 0,
  byte: 1,
  short: 2,
  int: 3,
  long: 4,
  float: 5,
  double: 6,
  byteArray: 7,
  string: 8,
  list: 9,
  compound: 10,
  intArray: 11,
  longArray: 12,
} as const;

/** Lossless tag tree, used when a file has to be written back. */
export type NbtTag =
  | { type: 1 | 2 | 3 | 5 | 6; value: number }
  | { type: 4; value: bigint }
  | { type: 7; value: Int8Array }
  | { type: 8; value: string }
  | { type: 9; itemType: number; value: NbtTag[] }
  | { type: 10; value: Map<string, NbtTag> }
  | { type: 11; value: Int32Array }
  | { type: 12; value: NbtLongArray };

export type NbtCompoundTag = Extract<NbtTag, { type: 10 }>;

export interface NbtDocument {
  rootName: string;
  root: NbtCompoundTag;
}

class NbtReader {
  private offset = 0;
  private readonly view: DataView;
  private readonly bytes: Uint8Array;
  private readonly decoder = new TextDecoder("utf-8");

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
    this.bytes = new Uint8Array(buffer);
  }

  readDocument(): NbtDocument {
    const type = this.u8();

    if (type !== TAG.compound) {
      throw new Error("Not an NBT file");
    }

    const rootName = this.string();
    return { rootName, root: { type: TAG.compound, value: this.compound() } };
  }

  private u8() {
    const value = this.view.getUint8(this.offset);
    this.offset += 1;
    return value;
  }

  private i32() {
    const value = this.view.getInt32(this.offset);
    this.offset += 4;
    return value;
  }

  private string() {
    const length = this.view.getUint16(this.offset);
    this.offset += 2;
    const value = this.decoder.decode(
      this.bytes.subarray(this.offset, this.offset + length),
    );
    this.offset += length;
    return value;
  }

  private compound(): Map<string, NbtTag> {
    const result = new Map<string, NbtTag>();

    for (;;) {
      const type = this.u8();

      if (type === TAG.end) {
        return result;
      }

      const name = this.string();
      result.set(name, this.payload(type));
    }
  }

  private payload(type: number): NbtTag {
    switch (type) {
      case TAG.byte: {
        const value = this.view.getInt8(this.offset);
        this.offset += 1;
        return { type, value };
      }
      case TAG.short: {
        const value = this.view.getInt16(this.offset);
        this.offset += 2;
        return { type, value };
      }
      case TAG.int:
        return { type, value: this.i32() };
      case TAG.long: {
        const value = this.view.getBigInt64(this.offset);
        this.offset += 8;
        return { type, value };
      }
      case TAG.float: {
        const value = this.view.getFloat32(this.offset);
        this.offset += 4;
        return { type, value };
      }
      case TAG.double: {
        const value = this.view.getFloat64(this.offset);
        this.offset += 8;
        return { type, value };
      }
      case TAG.byteArray: {
        const length = this.i32();
        const value = new Int8Array(
          this.bytes.buffer.slice(this.offset, this.offset + length),
        );
        this.offset += length;
        return { type, value };
      }
      case TAG.string:
        return { type, value: this.string() };
      case TAG.list: {
        const itemType = this.u8();
        const length = this.i32();
        const items: NbtTag[] = new Array(Math.max(length, 0));

        for (let index = 0; index < length; index += 1) {
          items[index] = this.payload(itemType);
        }

        return { type, itemType, value: items };
      }
      case TAG.compound:
        return { type, value: this.compound() };
      case TAG.intArray: {
        const length = this.i32();
        const value = new Int32Array(length);

        for (let index = 0; index < length; index += 1) {
          value[index] = this.i32();
        }

        return { type, value };
      }
      case TAG.longArray: {
        const length = this.i32();
        const words = new Uint32Array(length * 2);

        for (let index = 0; index < length * 2; index += 1) {
          words[index] = this.view.getUint32(this.offset);
          this.offset += 4;
        }

        return { type, value: new NbtLongArray(words) };
      }
      default:
        throw new Error(`Unknown NBT tag ${type}`);
    }
  }
}

class NbtWriter {
  private buffer: Uint8Array<ArrayBuffer> = new Uint8Array(1 << 16);
  private view = new DataView(this.buffer.buffer);
  private offset = 0;
  private readonly encoder = new TextEncoder();

  writeDocument(document: NbtDocument): Uint8Array<ArrayBuffer> {
    this.u8(TAG.compound);
    this.string(document.rootName);
    this.payload(document.root);
    return this.buffer.slice(0, this.offset);
  }

  private ensure(extra: number) {
    if (this.offset + extra <= this.buffer.length) {
      return;
    }

    let size = this.buffer.length * 2;

    while (size < this.offset + extra) {
      size *= 2;
    }

    const next = new Uint8Array(size);
    next.set(this.buffer.subarray(0, this.offset));
    this.buffer = next;
    this.view = new DataView(next.buffer);
  }

  private u8(value: number) {
    this.ensure(1);
    this.view.setUint8(this.offset, value);
    this.offset += 1;
  }

  private i32(value: number) {
    this.ensure(4);
    this.view.setInt32(this.offset, value);
    this.offset += 4;
  }

  private string(value: string) {
    const bytes = this.encoder.encode(value);
    this.ensure(2 + bytes.length);
    this.view.setUint16(this.offset, bytes.length);
    this.offset += 2;
    this.buffer.set(bytes, this.offset);
    this.offset += bytes.length;
  }

  private payload(tag: NbtTag) {
    switch (tag.type) {
      case TAG.byte:
        this.ensure(1);
        this.view.setInt8(this.offset, tag.value);
        this.offset += 1;
        return;
      case TAG.short:
        this.ensure(2);
        this.view.setInt16(this.offset, tag.value);
        this.offset += 2;
        return;
      case TAG.int:
        this.i32(tag.value);
        return;
      case TAG.long:
        this.ensure(8);
        this.view.setBigInt64(this.offset, tag.value);
        this.offset += 8;
        return;
      case TAG.float:
        this.ensure(4);
        this.view.setFloat32(this.offset, tag.value);
        this.offset += 4;
        return;
      case TAG.double:
        this.ensure(8);
        this.view.setFloat64(this.offset, tag.value);
        this.offset += 8;
        return;
      case TAG.byteArray:
        this.i32(tag.value.length);
        this.ensure(tag.value.length);
        this.buffer.set(
          new Uint8Array(tag.value.buffer, tag.value.byteOffset, tag.value.length),
          this.offset,
        );
        this.offset += tag.value.length;
        return;
      case TAG.string:
        this.string(tag.value);
        return;
      case TAG.list:
        this.u8(tag.value.length === 0 ? TAG.end : tag.itemType);
        this.i32(tag.value.length);

        for (const item of tag.value) {
          this.payload(item);
        }

        return;
      case TAG.compound:
        for (const [name, child] of tag.value) {
          this.u8(child.type);
          this.string(name);
          this.payload(child);
        }

        this.u8(TAG.end);
        return;
      case TAG.intArray:
        this.i32(tag.value.length);
        this.ensure(tag.value.length * 4);

        for (const value of tag.value) {
          this.view.setInt32(this.offset, value);
          this.offset += 4;
        }

        return;
      case TAG.longArray: {
        const { words } = tag.value;
        this.i32(words.length / 2);
        this.ensure(words.length * 4);

        for (const word of words) {
          this.view.setUint32(this.offset, word);
          this.offset += 4;
        }
      }
    }
  }
}

async function transform(
  bytes: BufferSource,
  stream: CompressionStream | DecompressionStream,
): Promise<ArrayBuffer> {
  return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
}

function toPlain(tag: NbtTag): NbtValue {
  switch (tag.type) {
    case TAG.list:
      return tag.value.map(toPlain);
    case TAG.compound: {
      const result: NbtCompound = {};

      for (const [name, child] of tag.value) {
        result[name] = toPlain(child);
      }

      return result;
    }
    default:
      return tag.value;
  }
}

export async function readNbtDocument(buffer: ArrayBuffer): Promise<NbtDocument> {
  const head = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
  const isGzip = head[0] === 0x1f && head[1] === 0x8b;
  const raw = isGzip
    ? await transform(buffer, new DecompressionStream("gzip"))
    : buffer;

  return new NbtReader(raw).readDocument();
}

export async function readNbt(buffer: ArrayBuffer): Promise<NbtCompound> {
  const { root } = await readNbtDocument(buffer);
  return toPlain(root) as NbtCompound;
}

export async function writeNbtDocument(document: NbtDocument): Promise<Blob> {
  const raw = new NbtWriter().writeDocument(document);
  const gzipped = await transform(raw, new CompressionStream("gzip"));
  return new Blob([gzipped], { type: "application/octet-stream" });
}

export function isCompound(value: NbtValue | undefined): value is NbtCompound {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !ArrayBuffer.isView(value) &&
    !(value instanceof NbtLongArray)
  );
}

export function numberOf(value: NbtValue | undefined, fallback = 0): number {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "bigint") {
    return Number(value);
  }

  return fallback;
}
