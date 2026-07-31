// Navigation link that updates the local router without a full page reload.
import { useRouter } from '../router/RouterContext.jsx';

// Renders an anchor tag and marks it active when its path matches.
function NavLink({ to, children }) {
  const { path, navigate } = useRouter();

  return (
    <a
      className={path === to ? 'active' : ''}
      href={to}
      onClick={(event) => {
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export default NavLink;
