import {
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  WalletCards,
  X,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Modal, { Field } from "../components/Modal";
import { useHMS } from "../context/HMSContext";

/* =========================================================
   TYPES
   ========================================================= */

type BillStatus = "Paid" | "Pending";

type BillingForm = {
  patient: string;
  amount: string;
  date: string;
  status: BillStatus;
};

type PatientLike = {
  id?: unknown;
  name?: unknown;
  Full_name?: unknown;
  Patient_Name?: unknown;
};

/* =========================================================
   CONSTANTS
   ========================================================= */

const BILL_STATUS_OPTIONS: Array<"All" | BillStatus> = [
  "All",
  "Paid",
  "Pending",
];

/* =========================================================
   HELPERS
   ========================================================= */

function createInitialForm(): BillingForm {
  return {
    patient: "",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Pending",
  };
}

function getPatientName(patient: unknown): string {
  if (!patient || typeof patient !== "object") {
    return "Unknown patient";
  }

  const record = patient as PatientLike;

  if (
    typeof record.name === "string" &&
    record.name.trim()
  ) {
    return record.name.trim();
  }

  if (
    typeof record.Full_name === "string" &&
    record.Full_name.trim()
  ) {
    return record.Full_name.trim();
  }

  if (
    typeof record.Patient_Name === "string" &&
    record.Patient_Name.trim()
  ) {
    return record.Patient_Name.trim();
  }

  return "Unknown patient";
}

function formatCurrency(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

function formatDate(value: string): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* =========================================================
   COMPONENT
   ========================================================= */

export default function Billing() {
  const {
    bills,
    patients,
    addBill,
  } = useHMS();

  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | BillStatus>("All");

  const [form, setForm] =
    useState<BillingForm>(createInitialForm);

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  /* =======================================================
     PATIENT OPTIONS
     ======================================================= */

  const patientOptions = useMemo(() => {
    return patients.map((patient) => {
      const record = patient as unknown as PatientLike;

      return {
        id: String(record.id ?? ""),
        name: getPatientName(patient),
      };
    });
  }, [patients]);

  /* =======================================================
     BILLING STATISTICS
     ======================================================= */

  const stats = useMemo(() => {
    const paidBills = bills.filter(
      (bill) => bill.status === "Paid"
    );

    const pendingBills = bills.filter(
      (bill) => bill.status === "Pending"
    );

    const totalRevenue = paidBills.reduce(
      (sum, bill) =>
        sum + Number(bill.amount || 0),
      0
    );

    const pendingAmount = pendingBills.reduce(
      (sum, bill) =>
        sum + Number(bill.amount || 0),
      0
    );

    const totalInvoices = bills.length;

    const collectionRate =
      totalInvoices > 0
        ? Math.round(
            (paidBills.length / totalInvoices) * 100
          )
        : 0;

    return {
      totalRevenue,
      pendingAmount,
      paidCount: paidBills.length,
      pendingCount: pendingBills.length,
      totalInvoices,
      collectionRate,
    };
  }, [bills]);

  /* =======================================================
     FILTERED INVOICES
     ======================================================= */

  const filteredBills = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...bills]
      .filter((bill) => {
        if (statusFilter === "All") {
          return true;
        }

        return bill.status === statusFilter;
      })
      .filter((bill) => {
        if (!query) {
          return true;
        }

        return (
          String(bill.id)
            .toLowerCase()
            .includes(query) ||
          String(bill.patient)
            .toLowerCase()
            .includes(query) ||
          String(bill.date)
            .toLowerCase()
            .includes(query) ||
          String(bill.status)
            .toLowerCase()
            .includes(query)
        );
      })
      .sort((a, b) => {
        const firstDate = new Date(a.date).getTime();
        const secondDate = new Date(b.date).getTime();

        if (
          !Number.isNaN(firstDate) &&
          !Number.isNaN(secondDate)
        ) {
          return secondDate - firstDate;
        }

        return String(b.id).localeCompare(
          String(a.id)
        );
      });
  }, [bills, search, statusFilter]);

  /* =======================================================
     MODAL
     ======================================================= */

  const openCreateModal = () => {
    setError("");

    setForm({
      ...createInitialForm(),
      patient:
        patientOptions[0]?.name ?? "",
    });

    setOpen(true);
  };

  const closeModal = () => {
    if (saving) {
      return;
    }

    setOpen(false);
    setError("");
  };

  /* =======================================================
     FORM CHANGE
     ======================================================= */

  const handleFormChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const {
      name,
      value,
    } = event.target;

    setForm((current) => ({
      ...current,

      [name]:
        name === "status"
          ? (value as BillStatus)
          : value,
    }));

    if (error) {
      setError("");
    }
  };

  /* =======================================================
     CREATE INVOICE
     ======================================================= */

  const saveInvoice = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const patient = form.patient.trim();

    const amount = Number(form.amount);

    /* ---------------- Validation ---------------- */

    if (!patient) {
      setError(
        "Please select a patient."
      );
      return;
    }

    if (!form.amount.trim()) {
      setError(
        "Please enter an invoice amount."
      );
      return;
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError(
        "Invoice amount must be greater than 0."
      );
      return;
    }

    if (!form.date) {
      setError(
        "Please select an invoice date."
      );
      return;
    }

    /* ---------------- Save ---------------- */

    try {
      setSaving(true);

      addBill({
        patient,
        amount,
        date: form.date,
        status: form.status,
      });

      setOpen(false);

      setError("");

      setForm(
        createInitialForm()
      );
    } catch (saveError) {
      console.error(
        "Failed to create invoice:",
        saveError
      );

      setError(
        "The invoice could not be created. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     EXPORT CSV
     ======================================================= */

  const exportInvoices = () => {
    if (!filteredBills.length) {
      window.alert(
        "There are no invoices to export."
      );
      return;
    }

    const headers = [
      "Invoice",
      "Patient",
      "Amount",
      "Date",
      "Status",
    ];

    const rows = filteredBills.map(
      (bill) => [
        String(bill.id),
        String(bill.patient),
        Number(
          bill.amount || 0
        ).toFixed(2),
        String(bill.date),
        String(bill.status),
      ]
    );

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map(
            (cell) =>
              `"${String(cell).replace(
                /"/g,
                '""'
              )}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = url;

    anchor.download =
      `mediflow-invoices-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

    document.body.appendChild(
      anchor
    );

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);
  };

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <div className="page-shell billing-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <PageHeader
        title="Billing & Payments"
        subtitle="Monitor invoices, revenue and outstanding payments."
        action={
          <button
            type="button"
            className="primary"
            onClick={openCreateModal}
            disabled={
              patients.length === 0
            }
            title={
              patients.length === 0
                ? "Add a patient before creating an invoice"
                : "Create a new invoice"
            }
          >
            <Plus size={17} />
            Create Invoice
          </button>
        }
      />

      {/* ===================================================
          STATISTICS
      =================================================== */}

      <section
        className="stats-grid"
        aria-label="Billing overview"
      >

        {/* Revenue */}

        <div className="stat-card">
          <div className="stat-icon green">
            <DollarSign size={21} />
          </div>

          <div className="stat-copy">
            <span>
              Total Revenue
            </span>

            <strong>
              {formatCurrency(
                stats.totalRevenue
              )}
            </strong>

            <small>
              {stats.paidCount}{" "}
              {stats.paidCount === 1
                ? "paid invoice"
                : "paid invoices"}
            </small>
          </div>

          <ArrowUpRight
            className="stat-arrow"
            size={19}
            aria-hidden="true"
          />
        </div>

        {/* Outstanding */}

        <div className="stat-card">
          <div className="stat-icon orange">
            <WalletCards size={21} />
          </div>

          <div className="stat-copy">
            <span>
              Outstanding
            </span>

            <strong>
              {formatCurrency(
                stats.pendingAmount
              )}
            </strong>

            <small>
              {stats.pendingCount}{" "}
              {stats.pendingCount === 1
                ? "invoice"
                : "invoices"}{" "}
              pending
            </small>
          </div>

          <ArrowDownRight
            className="stat-arrow"
            size={19}
            aria-hidden="true"
          />
        </div>

        {/* Total invoices */}

        <div className="stat-card">
          <div className="stat-icon">
            <Receipt size={21} />
          </div>

          <div className="stat-copy">
            <span>
              Total Invoices
            </span>

            <strong>
              {stats.totalInvoices}
            </strong>

            <small>
              All billing records
            </small>
          </div>
        </div>

        {/* Collection rate */}

        <div className="stat-card">
          <div className="stat-icon green">
            <ShieldCheck size={21} />
          </div>

          <div className="stat-copy">
            <span>
              Collection Rate
            </span>

            <strong>
              {stats.collectionRate}%
            </strong>

            <small>
              Paid vs. total invoices
            </small>
          </div>

          <CheckCircle2
            className="stat-arrow"
            size={19}
            aria-hidden="true"
          />
        </div>
      </section>

      {/* ===================================================
          INVOICE LEDGER
      =================================================== */}

      <section className="panel">

        <div className="panel-head">

          <div>
            <h2>
              Invoice Ledger
            </h2>

            <p>
              Search, filter and review your latest billing
              activity.
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={exportInvoices}
            disabled={
              filteredBills.length === 0
            }
          >
            <Download size={16} />
            Export CSV
          </button>

        </div>

        {/* =================================================
            SEARCH / FILTER TOOLBAR
        ================================================= */}

        <div className="toolbar standalone">

          <div
            className="inline-search"
            role="search"
            aria-label="Search invoices"
          >
            <Search
              size={16}
              aria-hidden="true"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search invoice, patient or status..."
              aria-label="Search invoices"
            />

            {search && (
              <button
                type="button"
                className="icon-btn"
                onClick={() =>
                  setSearch("")
                }
                aria-label="Clear invoice search"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <label className="filter-select">

            <span>
              Status
            </span>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | "All"
                    | BillStatus
                )
              }
              aria-label="Filter invoices by status"
            >
              {BILL_STATUS_OPTIONS.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status === "All"
                      ? "All Status"
                      : status}
                  </option>
                )
              )}
            </select>

          </label>

        </div>

        {/* =================================================
            TABLE
        ================================================= */}

        <div className="table-scroll">

          <table>

            <thead>
              <tr>
                <th>
                  Invoice
                </th>

                <th>
                  Patient
                </th>

                <th>
                  Amount
                </th>

                <th>
                  Date
                </th>

                <th>
                  Status
                </th>
              </tr>
            </thead>

            <tbody>

              {filteredBills.map(
                (bill) => (
                  <tr
                    key={String(
                      bill.id
                    )}
                  >

                    {/* Invoice */}

                    <td>
                      <div className="cell-main">

                        <div className="cell-icon">
                          <FileText
                            size={15}
                          />
                        </div>

                        <div>
                          <strong>
                            {String(
                              bill.id
                            )}
                          </strong>

                          <span>
                            Hospital invoice
                          </span>
                        </div>

                      </div>
                    </td>

                    {/* Patient */}

                    <td>
                      <strong>
                        {bill.patient}
                      </strong>
                    </td>

                    {/* Amount */}

                    <td>
                      <strong>
                        {formatCurrency(
                          Number(
                            bill.amount || 0
                          )
                        )}
                      </strong>
                    </td>

                    {/* Date */}

                    <td>
                      {formatDate(
                        String(
                          bill.date
                        )
                      )}
                    </td>

                    {/* Status */}

                    <td>
                      <StatusBadge
                        status={
                          bill.status
                        }
                      />
                    </td>

                  </tr>
                )
              )}

              {/* Empty state */}

              {filteredBills.length ===
                0 && (
                <tr>
                  <td
                    colSpan={5}
                  >
                    <div className="empty-state">

                      <div className="empty-icon">
                        <CreditCard
                          size={22}
                        />
                      </div>

                      <strong>
                        {search ||
                        statusFilter !==
                          "All"
                          ? "No matching invoices"
                          : "No invoices yet"}
                      </strong>

                      <span>
                        {search ||
                        statusFilter !==
                          "All"
                          ? "Try changing your search or status filter."
                          : "Create your first invoice to start tracking payments."}
                      </span>

                      {!search &&
                        statusFilter ===
                          "All" && (
                          <button
                            type="button"
                            className="primary"
                            onClick={
                              openCreateModal
                            }
                            disabled={
                              patients.length ===
                              0
                            }
                          >
                            <Plus
                              size={16}
                            />
                            Create Invoice
                          </button>
                        )}

                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* =================================================
            TABLE FOOTER
        ================================================= */}

        <div className="billing-footer">

          <span>
            Showing{" "}
            <strong>
              {
                filteredBills.length
              }
            </strong>{" "}
            of{" "}
            <strong>
              {bills.length}
            </strong>{" "}
            invoices
          </span>

          <span>
            Outstanding:{" "}
            <strong>
              {formatCurrency(
                stats.pendingAmount
              )}
            </strong>
          </span>

        </div>

      </section>

      {/* ===================================================
          CREATE INVOICE MODAL
      =================================================== */}

      <Modal
        open={open}
        title="Create Invoice"
        onClose={closeModal}
        footer={
          <>
            <button
              type="button"
              className="secondary"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="create-invoice-form"
              className="primary"
              disabled={
                saving ||
                patients.length === 0
              }
            >
              <Plus size={16} />

              {saving
                ? "Creating..."
                : "Create Invoice"}
            </button>
          </>
        }
      >

        <form
          id="create-invoice-form"
          onSubmit={saveInvoice}
          noValidate
        >

          {/* Validation message */}

          {error && (
            <div
              className="form-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="form-grid">

            {/* Patient */}

            <Field label="Patient">

              <select
                name="patient"
                value={form.patient}
                onChange={
                  handleFormChange
                }
                required
                disabled={saving}
              >

                <option value="">
                  Select a patient
                </option>

                {patientOptions.map(
                  (patient) => (
                    <option
                      key={patient.id}
                      value={
                        patient.name
                      }
                    >
                      {patient.name}
                    </option>
                  )
                )}

              </select>

            </Field>

            {/* Amount */}

            <Field label="Amount">

              <div className="input-with-prefix">

                <span>
                  $
                </span>

                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={
                    handleFormChange
                  }
                  required
                  disabled={saving}
                />

              </div>

            </Field>

            {/* Date */}

            <Field label="Invoice Date">

              <input
                name="date"
                type="date"
                value={form.date}
                onChange={
                  handleFormChange
                }
                required
                disabled={saving}
              />

            </Field>

            {/* Status */}

            <Field label="Payment Status">

              <select
                name="status"
                value={form.status}
                onChange={
                  handleFormChange
                }
                disabled={saving}
              >

                <option value="Pending">
                  Pending
                </option>

                <option value="Paid">
                  Paid
                </option>

              </select>

            </Field>

          </div>

          {/* =================================================
              INVOICE PREVIEW
          ================================================= */}

          <div className="invoice-preview">

            <div>
              <span>
                Invoice total
              </span>

              <strong>
                {formatCurrency(
                  Number(
                    form.amount
                  ) || 0
                )}
              </strong>
            </div>

            <div>
              <span>
                Payment status
              </span>

              <strong>
                {form.status}
              </strong>
            </div>

          </div>

        </form>

      </Modal>

    </div>
  );
}