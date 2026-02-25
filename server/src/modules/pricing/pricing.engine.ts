export class PricingEngine {
  calculate(basePrice: number, stock: number, demandScore = 20) {
    const normalizedDemand = Math.max(0, Math.min(100, demandScore));

    let stockAdjustment = 0;
    if (stock <= 10) {
      stockAdjustment = 0.18;
    } else if (stock <= 30) {
      stockAdjustment = 0.08;
    } else if (stock >= 200) {
      stockAdjustment = -0.12;
    } else if (stock >= 100) {
      stockAdjustment = -0.06;
    }

    const demandAdjustment = ((normalizedDemand - 20) / 80) * 0.28;
    const finalFactor = Math.min(1.5, Math.max(0.7, 1 + stockAdjustment + demandAdjustment));

    return Number((basePrice * finalFactor).toFixed(2));
  }
}
