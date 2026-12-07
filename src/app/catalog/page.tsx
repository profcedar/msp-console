import { Shell } from "@/components/shell";
import { Pill } from "@/components/ui";
import { catalogView, demoAssumptions } from "@/demo/model";

export default function CatalogPage() {
  const data = catalogView();
  return (
    <Shell current="/catalog">
      <h1>Catalog</h1>
      <p className="muted">
        Prices are dated. {data.asOfLabel} uses the row in effect that day. The device model is {demoAssumptions.modelRatio} computers per user, aimed at a {demoAssumptions.targetMarginLabel} margin.
      </p>
      <section className="card">
        <h2>Unit costs</h2>
        <table className="data">
          <thead>
            <tr>
              <th>Product</th>
              <th>Basis</th>
              <th className="num">Unit cost</th>
            </tr>
          </thead>
          <tbody>
            {data.products.map((product) => (
              <tr key={product.name}>
                <td>{product.name}</td>
                <td>{product.basis}</td>
                <td className="num">{product.unitCost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {data.packages.map((pkg) => (
        <section className="card" key={pkg.name}>
          <h2>
            {pkg.name} <span className="muted">{pkg.current} {pkg.unit}</span>
          </h2>
          <p className="small muted">Includes {pkg.components.join(", ")}.</p>
          <table className="data">
            <thead>
              <tr>
                <th>From</th>
                <th>Through</th>
                <th className="num">Price</th>
              </tr>
            </thead>
            <tbody>
              {pkg.history.map((row) => (
                <tr key={`${pkg.name}-${row.from}`}>
                  <td>{row.from}</td>
                  <td>{row.to}</td>
                  <td className="num">
                    {row.price} {row.current ? <Pill tone="good">in effect</Pill> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </Shell>
  );
}
