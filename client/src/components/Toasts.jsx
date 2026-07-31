// Displays short in-app notifications for employee status changes.
function Toasts({ items }) {
  if (!items.length) return null;

  return (
    <div className="toast-stack">
      {items.map((item) => (
        <div className="toast" key={item.id}>{item.message}</div>
      ))}
    </div>
  );
}

export default Toasts;
