type Props = { title: string; subtitle: string; action?: React.ReactNode };

export default function PageHeader({title, subtitle, action}: Props) {
  return <div className="page-header">
    <div><h1>{title}</h1><p>{subtitle}</p></div>
    {action}
  </div>;
}