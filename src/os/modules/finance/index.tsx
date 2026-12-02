// Money pages (/os/finance/*, /os/approvals): run by the GM & Finance portal; the Boss sees Approvals and Money.
import { NavLink } from 'react-router-dom';
import type { OsModule } from '../types';
import { InvoicesList, MoneyInOut, PrintDoc, QuotationsList } from './docs';
import { ProformasList } from './proformas';
import { ApprovalsPage, BudgetsPage, FinanceOverview, FinanceSettingsPage, MyRequestsPage, PayPage, PayrollPage, ReconcilePage, RegisterPage } from './pages';
import { PageTitle } from '@/os/OsLayout';

const wrap = (title: string, el: JSX.Element) => <div className="mx-auto max-w-3xl"><PageTitle tag="MONEY" title={title} />{el}</div>;

/** Invoices, proformas and quotations: one menu item, three tabs. */
const DOC_TABS = [['/os/finance/invoices', 'Invoices'], ['/os/finance/proformas', 'Proformas'], ['/os/finance/quotations', 'Quotations']] as const;
const docs = (title: string, el: JSX.Element) => (
  <div className="mx-auto max-w-3xl">
    <PageTitle tag="MONEY · INVOICES & QUOTES" title={title} />
    <nav aria-label="Money documents" className="mb-4 flex flex-wrap gap-1.5">
      {DOC_TABS.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `min-h-[40px] rounded-full px-4 py-2 text-sm font-bold no-underline ${isActive ? 'bg-basil text-white' : 'border border-basil-edge bg-white text-basil-deep'}`}>{label}</NavLink>)}
    </nav>
    {el}
  </div>
);

export const financeModule: OsModule = {
  key: 'finance',
  routes: [
    { path: 'approvals', element: <ApprovalsPage /> },
    { path: 'approvals/mine', element: <MyRequestsPage /> },
    { path: 'finance', element: <FinanceOverview /> },
    { path: 'finance/pay', element: <PayPage /> },
    { path: 'finance/requests', element: <RegisterPage /> },
    { path: 'finance/reconcile', element: <ReconcilePage /> },
    { path: 'finance/invoices', element: docs('Invoices', <InvoicesList />) },
    { path: 'finance/quotations', element: docs('Quotations', <QuotationsList />) },
    { path: 'finance/proformas', element: docs('Proforma invoices', <ProformasList />) },
    { path: 'finance/money', element: wrap('Income & expenses', <MoneyInOut />) },
    { path: 'finance/budgets', element: <BudgetsPage /> },
    { path: 'finance/payroll', element: <PayrollPage /> },
    { path: 'finance/settings', element: <FinanceSettingsPage /> },
    { path: 'finance/print/:kind/:id', element: <PrintDoc /> },
  ],
};
