import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/States.jsx';

export default function NotFound() {
  return (
    <EmptyState icon={Compass} title="Lost in the quad" text="The page you opened does not exist."
      action={<Link className="btn btn-primary" to="/">Back to dashboard</Link>} />
  );
}
