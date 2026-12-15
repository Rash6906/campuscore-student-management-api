// Card heading with a small ornament and an optional caption.
export default function SectionTitle({ title, sub, icon: Icon, right }) {
  return (
    <div className="section-title">
      <div className="section-title-main">
        {Icon && <span className="section-icon"><Icon size={16} /></span>}
        <div>
          <h3 className="card-title display-sm">{title}</h3>
          {sub && <p className="card-sub">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}
