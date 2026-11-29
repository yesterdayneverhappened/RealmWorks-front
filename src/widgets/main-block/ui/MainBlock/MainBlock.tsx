import { mainBlockLabels } from "../../constants/mainBlockLabels";
import styles from "./MainBlock.module.scss";

const cubes = [
  styles.cubeBackLeft,
  styles.cubeBackRight,
  styles.cubeFrontLeft,
  styles.cubeFrontRight,
  styles.cubeTop,
];

const sparkles = [
  styles.sparkleOne,
  styles.sparkleTwo,
  styles.sparkleThree,
  styles.sparkleFour,
];

const MainBlock = () => {
  return (
    <section className={styles.banner}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>{mainBlockLabels.eyebrow}</span>
        <h1 className={styles.title}>{mainBlockLabels.title}</h1>
        <p className={styles.description}>{mainBlockLabels.description}</p>
      </div>

      <div className={styles.visual} aria-hidden="true">
        <div className={styles.stack}>
          {cubes.map((cube) => (
            <span key={cube} className={`${styles.cube} ${cube}`} />
          ))}
        </div>

        {sparkles.map((sparkle) => (
          <span key={sparkle} className={`${styles.sparkle} ${sparkle}`} />
        ))}
      </div>
    </section>
  );
};

export default MainBlock;
