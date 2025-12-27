import React, { useState } from 'react';
import './ProfitCalculator.css';

// Helper to format currency
const formatCurrency = (value) => {
  if (isNaN(value) || value === '' || value == null) return '';
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
};

// Tooltips content for each field
const tooltips = {
  sellingPrice: 'The price you are selling the product for on Amazon.',
  productCost: 'Total cost you paid for acquiring the product.',
  referralFeePct: 'Amazon’s referral fee percentage, usually 8-15% depending on category.',
  fbaFee: 'Fulfillment by Amazon fee per unit, based on size and weight.',
  shippingCost: 'Your shipping cost to send inventory to Amazon (per unit).',
};

const initialState = {
  sellingPrice: '',
  productCost: '',
  referralFeePct: '',
  fbaFee: '',
  shippingCost: '',
};

const validate = (name, value) => {
  if (value === '') return 'Required';
  if (isNaN(value)) return 'Must be a number';
  if (Number(value) < 0) return 'Cannot be negative';
  if (name === 'referralFeePct' && Number(value) > 99) return 'Unusually high%';
  if ((name === 'sellingPrice' || name === 'productCost' || name === 'fbaFee' || name === 'shippingCost') && Number(value) > 100000) return 'Too large';
  return '';
};

function ProfitCalculator() {
  const [fields, setFields] = useState(initialState);
  const [touched, setTouched] = useState({});

  // Compute each value
  const validFields = Object.keys(fields).every(k => validate(k, fields[k]) === '');
  const sellingPrice = Number(fields.sellingPrice);
  const productCost = Number(fields.productCost);
  const referralFeePct = Number(fields.referralFeePct) / 100;
  const fbaFee = Number(fields.fbaFee);
  const shippingCost = Number(fields.shippingCost);
  const referralFee = validFields ? sellingPrice * referralFeePct : 0;
  const totalCost = validFields ? productCost + referralFee + fbaFee + shippingCost : 0;
  const netProfit = validFields ? sellingPrice - totalCost : 0;
  const profitMargin = validFields && sellingPrice !== 0 ? (netProfit / sellingPrice) * 100 : 0;

  // Handlers
  const handleInput = (e) => {
    const { name, value } = e.target;
    setFields({ ...fields, [name]: value });
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const reset = () => {
    setFields(initialState);
    setTouched({});
  };

  // Color for result
  let marginStyle = '';
  if (validFields && fields.sellingPrice !== '') {
    marginStyle = profitMargin > 0 ? 'positive' : 'negative';
  }
  return (
    <div className="fba-card">
      <h2>Amazon FBA Profit Calculator</h2>
      <form className="fba-form" onSubmit={e => e.preventDefault()}>
        <div className="fba-section">
          <h3>Inputs</h3>
          {['sellingPrice', 'productCost', 'referralFeePct', 'fbaFee', 'shippingCost'].map((field) => (
            <div key={field} className="input-row">
              <label htmlFor={field}>
                {field === 'sellingPrice' ? 'Selling Price' :
                 field === 'productCost' ? 'Product Cost' :
                 field === 'referralFeePct' ? 'Referral Fee (%)' :
                 field === 'fbaFee' ? 'FBA Fee' :
                 'Shipping Cost'}
                <span className="tooltip">
                  <span className="info-icon">&#9432;</span>
                  <span className="tooltip-text">{tooltips[field]}</span>
                </span>
              </label>
              <div className="input-box">
              <span className="input-prefix">{field === 'referralFeePct' ? '' : '$'}</span>
              <input
                type="text"
                autoComplete="off"
                inputMode="decimal"
                name={field}
                value={fields[field]}
                id={field}
                placeholder={field === 'referralFeePct' ? 'e.g. 15' : 'e.g. 19.99'}
                onChange={handleInput}
                onBlur={handleBlur}
              />
              </div>
              <span className="error-msg">
                {touched[field] && validate(field, fields[field])}
              </span>
            </div>
          ))}
        </div>
        <div className="fba-section">
          <h3>Results</h3>
          <div className="results-row label-output">
            <span>Referral Fee</span>
            <span>{formatCurrency(referralFee)}</span>
          </div>
          <div className="results-row label-output">
            <span>Total Cost</span>
            <span>{formatCurrency(totalCost)}</span>
          </div>
          <div className="results-row label-output">
            <span>Net Profit</span>
            <span>{formatCurrency(netProfit)}</span>
          </div>
          <div className={`results-row margin-row label-output ${marginStyle}`}>
            <span>Profit Margin</span>
            <span>{validFields && fields.sellingPrice !== '' ? `${profitMargin.toFixed(2)}%` : ''}</span>
          </div>
        </div>
        <button type="button" className="reset-btn" onClick={reset}>
          Reset
        </button>
      </form>
    </div>
  );
}

export default ProfitCalculator;

