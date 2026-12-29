type Item = {
  label: string;
  total: number;
};

type Props = {
  ariaLabel: string;
  total: number;
  items: Item[];
  colors: string[];
};

function formatNumber(value: number): string {
  return value.toLocaleString("en-PH");
}

export default function AnalyticsDonut({ ariaLabel, total, items, colors }: Props) {
  return (
    <div className="analytics-donut-wrap">
      {total > 0 ? (
        <svg
          className="analytics-donut"
          viewBox="0 0 42 42"
          role="img"
          aria-label={ariaLabel}
        >
          <circle
            cx="21"
            cy="21"
            r="15.915"
            fill="transparent"
            stroke="#E4EFE9"
            strokeWidth="7"
          />
          <g transform="rotate(-90 21 21)">
            {items.map((item, index) => {
              const percentage = (item.total / total) * 100;
              const currentOffset = items
                .slice(0, index)
                .reduce((sum, previous) => sum + (previous.total / total) * 100, 0);

              return (
                <circle
                  key={item.label}
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  stroke={colors[index % colors.length]}
                  strokeWidth="7"
                  pathLength="100"
                  strokeDasharray={`${percentage} ${100 - percentage}`}
                  strokeDashoffset={-currentOffset}
                />
              );
            })}
          </g>
          <text x="21" y="20" textAnchor="middle" className="analytics-donut-total">
            {formatNumber(total)}
          </text>
          <text x="21" y="25" textAnchor="middle" className="analytics-donut-caption">
            residents
          </text>
        </svg>
      ) : (
        <div className="analytics-empty-chart">No resident data</div>
      )}

      <ul className="analytics-legend">
        {items.map((item, index) => {
          const percentage = total > 0 ? (item.total / total) * 100 : 0;
          return (
            <li key={item.label}>
              <span className="analytics-legend-label">
                <span
                  className="analytics-legend-dot"
                  style={{ backgroundColor: colors[index % colors.length] }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
              <span className="analytics-legend-value">
                {formatNumber(item.total)} ({percentage.toFixed(1)}%)
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
