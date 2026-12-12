import { CategoryInTree } from 'swagger/services';
import styles from './CategoryCard.module.css';
import Image from 'next/image';

type Props = {
  category: CategoryInTree;
  onDownload: (format: 'excel' | 'pdf') => void;
  activeFormat: 'excel' | 'pdf' | null;
  activeCategoryUrl: string | null;
  progress: number;
  disabled?: boolean;
};

export default function CategoryCard({
  category,
  onDownload,
  activeFormat,
  activeCategoryUrl,
  progress,
  disabled,
}: Props) {
  const isThisCategory = activeCategoryUrl === category.url;
  const excelLoading = activeFormat === 'excel' && isThisCategory;
  const pdfLoading = activeFormat === 'pdf' && isThisCategory;

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <Image
          src={category.image!}
          alt={category.name ?? 'Категория'}
          className={styles.image}
          loading="lazy"
          quality={100}
          width={820}
          height={1024}
        />
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{category.name}</h3>
        {category.desc && <p className={styles.desc}>{category.desc}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnExcel}`}
            onClick={() => onDownload('excel')}
            disabled={disabled}
          >
            {excelLoading ? `${progress}%` : 'Excel'}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPdf}`}
            onClick={() => onDownload('pdf')}
            disabled={disabled}
          >
            {pdfLoading ? `${progress}%` : 'PDF'}
          </button>
        </div>
      </div>
    </article>
  );
}
