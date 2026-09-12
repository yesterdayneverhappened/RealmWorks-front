import styles from "./AuthBackground.module.scss";

const cubes = [
  styles.cubeGrass,
  styles.cubeAmethyst,
  styles.cubeGold,
  styles.cubeStone,
  styles.cubeLapis,
  styles.cubeMoss,
  styles.cubeStackBase,
  styles.cubeStackMid,
  styles.cubeStackTop,
];

/**
 * Fully generated in CSS: isometric cubes are drawn with a hexagon clip-path
 * plus a three-stop conic gradient, so the scene ships without any bitmap or
 * third-party artwork.
 */
const AuthBackground = () => {
  return (
    <div className={styles.background} aria-hidden="true">
      <div className={styles.aurora} />
      <div className={styles.grid} />

      <div className={styles.scene}>
        {cubes.map((cube) => (
          <span key={cube} className={`${styles.cube} ${cube}`} />
        ))}
      </div>

      <div className={styles.veil} />
    </div>
  );
};

export default AuthBackground;
