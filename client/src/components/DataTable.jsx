// Reusable table renderer for simple list pages.
// Columns are passed as label/render pairs so each page controls cell content.
function DataTable({ rows, columns }) {
  if (!rows.length) return <p className="empty">No records found.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map(([label]) => <th key={label}>{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map(([label, render]) => <td key={label} className={`col-${label.toLowerCase().replace(/\s+/g, '-')}`}>{render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
