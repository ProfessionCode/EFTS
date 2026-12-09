interface PageNoticeProps {
  title: string;
  message: string;
}

const PageNotice = ({ title, message }: PageNoticeProps) => (
  <aside className="page-notice" role="status" aria-live="polite">
    <div className="page-notice__content">
      <span className="page-notice__icon" aria-hidden="true">i</span>
      <p>
        <strong>{title}</strong> {message}
      </p>
    </div>
  </aside>
);

export default PageNotice;
