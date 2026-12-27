import { CSSProperties, FC } from "react"
import type { ComparisonNote } from "../../lib/featuredComparisons"
import type { DishItem } from "../../types/dish"

type Props = { a: DishItem; b: DishItem; points: ComparisonNote["points"] }

const cell: CSSProperties = {
  borderBottom: "1px solid var(--c-border)",
  lineHeight: 1.7,
  padding: "0.5rem 0.625rem",
  textAlign: "left",
  verticalAlign: "top",
}

export const ComparisonPointsTable: FC<Props> = ({ a, b, points }) => (
  <table
    style={{
      background: "var(--c-bg)",
      borderCollapse: "collapse",
      fontSize: "0.875rem",
      tableLayout: "fixed",
      width: "100%",
    }}
  >
    <thead>
      <tr>
        <th
          scope="col"
          style={{
            ...cell,
            color: "var(--c-text-sub)",
            fontSize: "0.75rem",
            width: "26%",
          }}
        >
          項目
        </th>
        {[a, b].map((dish) => (
          <th key={dish.id} scope="col" style={{ ...cell, fontWeight: 700 }}>
            {dish.name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {points.map((point) => (
        <tr key={point.label}>
          <th
            scope="row"
            style={{
              ...cell,
              color: "var(--c-text-sub)",
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            {point.label}
          </th>
          <td style={cell}>{point.a}</td>
          <td style={cell}>{point.b}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
