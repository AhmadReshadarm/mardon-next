import styles from 'components/store/DownloadsPage/CategoryCard.module.css';

type SkeletonProps = {
  index?: number;
};

export const CategoryCardSkeleton = ({ index = 0 }: SkeletonProps) => {
  return (
    <article className={styles.card} aria-hidden="true" data-index={index}>
      {/* Image area — same 820/1024 aspect ratio as the real card */}
      <div className={styles.imageWrap}>
        <div
          className={styles.LoaderMask}
          style={{ width: '100%', height: '100%', borderRadius: 0 }}
        />
      </div>

      {/* Body — title / desc / actions */}
      <div className={styles.body}>
        <div
          className={styles.LoaderMask}
          style={{ width: '75%', height: '18px' }}
        />

        <div
          className={styles.LoaderMask}
          style={{ width: '100%', height: '12px' }}
        />
        <div
          className={styles.LoaderMask}
          style={{ width: '90%', height: '12px' }}
        />
        <div
          className={styles.LoaderMask}
          style={{ width: '60%', height: 12 }}
        />

        <div className={styles.actions}>
          <div
            className={styles.LoaderMask}
            style={{ flex: 1, height: 38, borderRadius: 22 }}
          />
          <div
            className={styles.LoaderMask}
            style={{ flex: 1, height: 38, borderRadius: 22 }}
          />
        </div>
      </div>
    </article>
  );
};

type GridProps = {
  count?: number;
};

export const CategoryCardSkeletonGrid = ({ count = 8 }: GridProps) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <CategoryCardSkeleton key={index} index={index} />
      ))}
    </>
  );
};

export default CategoryCardSkeletonGrid;
