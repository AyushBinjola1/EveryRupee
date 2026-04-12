export interface SipInputs {
  monthlyInvestment: number;
  annualReturnRate: number;
  years: number;
}

export interface SipSummary {
  investedAmount: number;
  estimatedReturns: number;
  futureValue: number;
}

export function calculateSip(inputs: SipInputs): SipSummary {
  const monthlyRate = inputs.annualReturnRate / 12 / 100;
  const totalMonths = inputs.years * 12;
  const investedAmount = inputs.monthlyInvestment * totalMonths;

  if (monthlyRate === 0) {
    return {
      investedAmount,
      estimatedReturns: 0,
      futureValue: investedAmount,
    };
  }

  const futureValue =
    inputs.monthlyInvestment *
    ((((1 + monthlyRate) ** totalMonths - 1) / monthlyRate) * (1 + monthlyRate));

  return {
    investedAmount,
    estimatedReturns: futureValue - investedAmount,
    futureValue,
  };
}

export interface EmiInputs {
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
}

export interface EmiSummary {
  monthlyEmi: number;
  totalInterest: number;
  totalAmount: number;
}

export function calculateEmi(inputs: EmiInputs): EmiSummary {
  const principal = Math.max(inputs.principal, 0);
  const monthlyRate = Math.max(inputs.annualInterestRate, 0) / 12 / 100;
  const tenureMonths = Math.max(Math.round(inputs.tenureMonths), 1);

  if (monthlyRate === 0) {
    const monthlyEmi = principal / tenureMonths;
    return {
      monthlyEmi,
      totalInterest: 0,
      totalAmount: principal,
    };
  }

  const growthFactor = (1 + monthlyRate) ** tenureMonths;
  const monthlyEmi =
    (principal * monthlyRate * growthFactor) / (growthFactor - 1);
  const totalAmount = monthlyEmi * tenureMonths;

  return {
    monthlyEmi,
    totalInterest: totalAmount - principal,
    totalAmount,
  };
}

export interface RetirementInputs {
  currentAge: number;
  retirementAge: number;
  currentMonthlyExpenses: number;
  expectedInflationRate: number;
  expectedReturnRate: number;
}

export interface RetirementSummary {
  yearsToRetire: number;
  inflationAdjustedMonthlyExpenses: number;
  annualRetirementExpense: number;
  requiredCorpus: number;
  realReturnRate: number;
}

export function calculateRetirementCorpus(
  inputs: RetirementInputs,
): RetirementSummary {
  const currentAge = Math.max(inputs.currentAge, 0);
  const retirementAge = Math.max(inputs.retirementAge, currentAge);
  const currentMonthlyExpenses = Math.max(inputs.currentMonthlyExpenses, 0);
  const inflationRate = Math.max(inputs.expectedInflationRate, 0) / 100;
  const returnRate = Math.max(inputs.expectedReturnRate, 0) / 100;
  const yearsToRetire = retirementAge - currentAge;

  const inflationAdjustedMonthlyExpenses =
    currentMonthlyExpenses * (1 + inflationRate) ** yearsToRetire;
  const annualRetirementExpense = inflationAdjustedMonthlyExpenses * 12;
  const requiredCorpus = annualRetirementExpense / 0.04;
  const realReturnRate = ((1 + returnRate) / (1 + inflationRate) - 1) * 100;

  return {
    yearsToRetire,
    inflationAdjustedMonthlyExpenses,
    annualRetirementExpense,
    requiredCorpus,
    realReturnRate,
  };
}

export interface InsuranceMapperInputs {
  annualIncome: number;
  currentLiabilities: number;
  existingCover: number;
}

export function calculateRecommendedTermCover(inputs: InsuranceMapperInputs) {
  const annualIncome = Math.max(inputs.annualIncome, 0);
  const currentLiabilities = Math.max(inputs.currentLiabilities, 0);
  const existingCover = Math.max(inputs.existingCover, 0);

  return Math.max(annualIncome * 15 + currentLiabilities - existingCover, 0);
}

export interface BudgetSplit {
  needs: number;
  wants: number;
  savings: number;
}

export function generateBudgetSplit(monthlyTakeHomePay: number): BudgetSplit {
  const safeIncome = Math.max(monthlyTakeHomePay, 0);

  return {
    needs: safeIncome * 0.5,
    wants: safeIncome * 0.3,
    savings: safeIncome * 0.2,
  };
}

export interface ReverseGstSummary {
  baseValue: number;
  totalGst: number;
  cgst: number;
  sgst: number;
  total: number;
}

export function calculateReverseGst(finalPrice: number, gstRate: number): ReverseGstSummary {
  const safeFinalPrice = Math.max(finalPrice, 0);
  const safeRate = Math.max(gstRate, 0);
  const baseValue = safeFinalPrice / (1 + safeRate / 100);
  const totalGst = safeFinalPrice - baseValue;

  return {
    baseValue,
    totalGst,
    cgst: totalGst / 2,
    sgst: totalGst / 2,
    total: safeFinalPrice,
  };
}

export function calculateCagr(
  initialInvestment: number,
  finalValue: number,
  years: number,
) {
  const safeInitial = Math.max(initialInvestment, 0);
  const safeFinal = Math.max(finalValue, 0);
  const safeYears = Math.max(years, 0);

  if (safeInitial <= 0 || safeFinal <= 0 || safeYears <= 0) {
    return 0;
  }

  return ((safeFinal / safeInitial) ** (1 / safeYears) - 1) * 100;
}

export function calculateInflationAdjustedGoal(
  currentCost: number,
  yearsToGoal: number,
  inflationRate: number,
) {
  const safeCost = Math.max(currentCost, 0);
  const safeYears = Math.max(yearsToGoal, 0);
  const safeInflation = Math.max(inflationRate, 0) / 100;

  return safeCost * (1 + safeInflation) ** safeYears;
}

interface TaxSlab {
  limit: number;
  rate: number;
}

const oldRegimeSlabs: TaxSlab[] = [
  { limit: 250_000, rate: 0 },
  { limit: 500_000, rate: 0.05 },
  { limit: 1_000_000, rate: 0.2 },
  { limit: Number.POSITIVE_INFINITY, rate: 0.3 },
];

const newRegimeSlabs: TaxSlab[] = [
  { limit: 300_000, rate: 0 },
  { limit: 700_000, rate: 0.05 },
  { limit: 1_000_000, rate: 0.1 },
  { limit: 1_200_000, rate: 0.15 },
  { limit: 1_500_000, rate: 0.2 },
  { limit: Number.POSITIVE_INFINITY, rate: 0.3 },
];

function calculateSlabTax(taxableIncome: number, slabs: TaxSlab[]) {
  let totalTax = 0;
  let lowerBound = 0;

  for (const slab of slabs) {
    if (taxableIncome <= lowerBound) {
      break;
    }

    const slabIncome = Math.min(taxableIncome, slab.limit) - lowerBound;
    if (slabIncome > 0) {
      totalTax += slabIncome * slab.rate;
    }
    lowerBound = slab.limit;
  }

  return totalTax;
}

export interface TaxComparisonInputs {
  annualIncome: number;
  oldRegimeDeductions: number;
}

export interface TaxComparisonResult {
  oldRegimeTaxableIncome: number;
  newRegimeTaxableIncome: number;
  oldRegimeTax: number;
  newRegimeTax: number;
  recommendedRegime: "Old" | "New" | "Tie";
  savings: number;
}

export function compareTaxRegimes(
  inputs: TaxComparisonInputs,
): TaxComparisonResult {
  const oldTaxableIncome = Math.max(inputs.annualIncome - 50_000 - inputs.oldRegimeDeductions, 0);
  const newTaxableIncome = Math.max(inputs.annualIncome - 75_000, 0);

  let oldTax = calculateSlabTax(oldTaxableIncome, oldRegimeSlabs);
  let newTax = calculateSlabTax(newTaxableIncome, newRegimeSlabs);

  if (oldTaxableIncome <= 500_000) {
    oldTax = 0;
  }

  if (newTaxableIncome <= 700_000) {
    newTax = 0;
  }

  oldTax *= 1.04;
  newTax *= 1.04;

  if (Math.abs(oldTax - newTax) < 1) {
    return {
      oldRegimeTaxableIncome: oldTaxableIncome,
      newRegimeTaxableIncome: newTaxableIncome,
      oldRegimeTax: oldTax,
      newRegimeTax: newTax,
      recommendedRegime: "Tie",
      savings: 0,
    };
  }

  const recommendedRegime = oldTax < newTax ? "Old" : "New";
  const savings = Math.abs(oldTax - newTax);

  return {
    oldRegimeTaxableIncome: oldTaxableIncome,
    newRegimeTaxableIncome: newTaxableIncome,
    oldRegimeTax: oldTax,
    newRegimeTax: newTax,
    recommendedRegime,
    savings,
  };
}
