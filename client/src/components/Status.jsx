// Displays a leave request status with matching visual styling.
function Status({ value }) {
  return <span className={`status status-${value.toLowerCase()}`}>{value}</span>;
}

export default Status;
