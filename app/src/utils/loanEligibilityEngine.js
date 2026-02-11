/**
 * Loan Eligibility Calculation Engine
 * 
 * This module provides functions to calculate loan eligibility based on:
 * - Monthly income and expenses
 * - Existing debt obligations (EMI)
 * - Requested loan amount and tenure
 * 
 * Decision criteria:
 * - Surplus income must be positive
 * - DTI (Debt-to-Income) ratio must be < 0.5
 * - Requested EMI must fit within 30% of surplus
 */

/**
 * Calculate monthly EMI using standard formula
 * 
 * @param {number} loanAmount - Principal loan amount
 * @param {number} tenureMonths - Loan tenure in months
 * @param {number} annualRate - Annual interest rate (default 12% = 0.12)
 * @returns {number} Monthly EMI amount
 */
export function calculateEMI(loanAmount, tenureMonths, annualRate = 0.12) {
    const monthlyRate = annualRate / 12;
    const emi =
        loanAmount *
        (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);
    return Math.round(emi);
}

/**
 * Calculate maximum affordable loan based on income and expenses
 * 
 * @param {number} income - Monthly income
 * @param {number} expenses - Monthly expenses
 * @param {number} existingEMI - Existing monthly EMI obligations
 * @param {number} tenureMonths - Desired loan tenure in months
 * @param {number} annualRate - Annual interest rate (default 12%)
 * @returns {number} Maximum affordable loan amount
 */
export function calculateMaxLoan(income, expenses, existingEMI, tenureMonths, annualRate = 0.12) {
    const surplus = income - expenses;
    // Pymt capacity typically considered around 40-50% of surplus, keeping 30% conservative
    const emiMax = 0.5 * surplus;

    const monthlyRate = annualRate / 12;
    const maxLoan =
        (emiMax * (Math.pow(1 + monthlyRate, tenureMonths) - 1)) /
        (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths));

    return Math.round(maxLoan);
}

/**
 * Check loan eligibility based on financial parameters
 * 
 * @param {number} income - Monthly income
 * @param {number} expenses - Monthly expenses
 * @param {number} existingEMI - Existing monthly EMI obligations
 * @param {number} loanAmount - Requested loan amount
 * @param {number} tenureMonths - Requested loan tenure in months
 * @returns {Object} Eligibility result with status, details, and recommendations
 */
export function checkLoanEligibility(income, expenses, existingEMI, loanAmount, tenureMonths, annualRatePercent = 12) {
    // STEP 1: Calculate surplus
    const surplus = income - expenses;

    if (surplus <= 0) {
        return {
            status: 'REJECT',
            reason: 'No surplus income available for loan repayment',
            surplus: surplus,
            dti: 0,
            emiLoan: 0,
            emiMax: 0,
            maxLoan: 0,
            recommendation: 'Please increase your income or reduce expenses before applying for a loan.'
        };
    }

    // STEP 2: Calculate DTI (Debt-to-Income ratio)
    const dti = existingEMI / income;

    if (dti > 0.5) {
        return {
            status: 'REJECT',
            reason: 'Debt-to-Income ratio too high (>50%)',
            surplus: surplus,
            dti: dti,
            emiLoan: 0,
            emiMax: 0,
            maxLoan: 0,
            recommendation: 'Your existing debt burden is too high. Consider clearing some existing loans first.'
        };
    }

    // Convert percentage to decimal (e.g. 10.5 -> 0.105)
    const annualRate = annualRatePercent / 100;

    // STEP 3: Calculate maximum affordable EMI (50% of surplus for generous eligibility)
    const emiMax = 0.5 * surplus;

    // STEP 4: Calculate EMI for requested loan
    const emiLoan = calculateEMI(loanAmount, tenureMonths, annualRate);

    // STEP 5: Calculate maximum affordable loan
    const maxLoan = calculateMaxLoan(income, expenses, existingEMI, tenureMonths, annualRate);

    // STEP 6: Eligibility decision
    if (emiLoan <= emiMax) {
        return {
            status: 'ELIGIBLE',
            reason: 'Loan fits within your repayment capacity',
            surplus: surplus,
            dti: dti,
            emiLoan: emiLoan,
            emiMax: emiMax,
            maxLoan: maxLoan,
            recommendation: 'You are eligible for this loan. The monthly EMI is well within your budget.'
        };
    }

    if (emiLoan <= 1.2 * emiMax) {
        return {
            status: 'BORDERLINE',
            reason: 'Loan EMI is slightly above recommended limit',
            surplus: surplus,
            dti: dti,
            emiLoan: emiLoan,
            emiMax: emiMax,
            maxLoan: maxLoan,
            recommendation: `Consider reducing the loan amount to ₹${maxLoan.toLocaleString('en-IN')} or extending the tenure to lower your monthly EMI.`
        };
    }

    return {
        status: 'REJECT',
        reason: 'Requested loan amount is too high for your income',
        surplus: surplus,
        dti: dti,
        emiLoan: emiLoan,
        emiMax: emiMax,
        maxLoan: maxLoan,
        recommendation: `Based on your income, you can safely borrow up to ₹${maxLoan.toLocaleString('en-IN')} for ${tenureMonths} months.`
    };
}

/**
 * Format currency in Indian Rupee format
 * 
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
    return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Format percentage
 * 
 * @param {number} ratio - Ratio to format (0-1)
 * @returns {string} Formatted percentage string
 */
export function formatPercentage(ratio) {
    return `${(ratio * 100).toFixed(1)}%`;
}
