/** The heading every seller and admin page starts with. */
export default function PanelPage({ title, hint, action, children }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5 md:mb-6">
        <div className="min-w-0">
          <h1 className="headline text-[26px] md:text-[32px]">{title}</h1>
          {hint && <p className="text-[15px] text-muted mt-1.5 max-w-[60ch] leading-relaxed">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </>
  );
}
