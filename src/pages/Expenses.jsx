import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import "./Expenses.css";

const cats = [
  "Food",
  "Transport",
  "Hotel",
  "Activities",
  "Shopping",
  "Other",
];

const empty = {
  tripId: "",
  expenseName: "",
  amount: "",
  category: "Food",
  paidBy: "",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
};

export default function Expenses() {
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(empty);
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState("");

  // ==============================
  // LOAD TRIPS AND EXPENSES
  // ==============================

  const load = async () => {
    try {
      setError("");

      const [t, e] = await Promise.all([
        api("/trips"),
        api("/expenses"),
      ]);

      setTrips(t.trips || []);
      setExpenses(e.expenses || []);

      // Automatically select first trip
      if (!form.tripId && t.trips?.length > 0) {
        setForm((x) => ({
          ...x,
          tripId: t.trips[0]._id,
        }));
      }
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ==============================
  // ADD / UPDATE EXPENSE
  // ==============================

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      const body = {
        ...form,
        amount: Number(form.amount),
      };

      if (edit) {
        await api("/expenses/" + edit, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        await api("/expenses", {
          method: "POST",
          body: JSON.stringify(body),
        });
      }

      // Reset form
      setForm({
        ...empty,
        tripId: form.tripId,
      });

      setEdit(null);

      // Reload data
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  // ==============================
  // DELETE EXPENSE
  // ==============================

  const remove = async (id) => {
    if (!window.confirm("Delete this expense?")) {
      return;
    }

    try {
      setError("");

      await api("/expenses/" + id, {
        method: "DELETE",
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  // ==============================
  // EDIT EXPENSE
  // ==============================

  const startEdit = (expense) => {
    setEdit(expense._id);

    setForm({
      tripId: expense.tripId,
      expenseName: expense.expenseName,
      amount: expense.amount,
      category: expense.category,
      paidBy: expense.paidBy,
      date: expense.date
        ? expense.date.slice(0, 10)
        : "",
      notes: expense.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==============================
  // CANCEL EDIT
  // ==============================

  const cancelEdit = () => {
    setEdit(null);

    setForm({
      ...empty,
      tripId:
        trips.length > 0
          ? trips[0]._id
          : "",
    });
  };

  // ==============================
  // GROUP EXPENSES BY TRIP
  // ==============================

  const byTrip = useMemo(() => {
    const map = {};

    trips.forEach((trip) => {
      map[trip._id] = expenses.filter(
        (expense) =>
          expense.tripId === trip._id
      );
    });

    return map;
  }, [trips, expenses]);

  // ==============================
  // UI
  // ==============================

  return (
    <main className="page">
      <div className="container">

        {/* ==========================
            PAGE HEADER
        ========================== */}

        <h1>Expenses</h1>

        <p className="muted">
          Every expense belongs to one trip.
        </p>

        {/* ERROR */}

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        <div className="expense-layout">

          {/* ==========================
              EXPENSE FORM
          ========================== */}

          <form
            className="glass expense-form form"
            onSubmit={submit}
          >

            <h2>
              {edit ? "Edit" : "Add"} expense
            </h2>

            {/* TRIP */}

            <label>
              Trip

              <select
                value={form.tripId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tripId: e.target.value,
                  })
                }
                required
              >

                <option value="">
                  Select trip
                </option>

                {trips.map((trip) => (
                  <option
                    key={trip._id}
                    value={trip._id}
                  >
                    {trip.destination}
                  </option>
                ))}

              </select>
            </label>

            {/* EXPENSE NAME */}

            <label>
              Expense name

              <input
                type="text"
                required
                value={form.expenseName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expenseName:
                      e.target.value,
                  })
                }
                placeholder="e.g. Hotel Booking"
              />
            </label>

            {/* AMOUNT + CATEGORY */}

            <div className="two form">

              <label>
                Amount

                <input
                  type="number"
                  min="0"
                  required
                  value={form.amount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      amount: e.target.value,
                    })
                  }
                  placeholder="₹ 0"
                />
              </label>

              <label>
                Category

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category:
                        e.target.value,
                    })
                  }
                >

                  {cats.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}

                </select>
              </label>

            </div>

            {/* PAID BY */}

            <label>
              Paid by

              <input
                type="text"
                required
                value={form.paidBy}
                onChange={(e) =>
                  setForm({
                    ...form,
                    paidBy: e.target.value,
                  })
                }
                placeholder="Member name"
              />
            </label>

            {/* DATE */}

            <label>
              Date

              <input
                type="date"
                required
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date: e.target.value,
                  })
                }
              />
            </label>

            {/* NOTES */}

            <label>
              Notes

              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes: e.target.value,
                  })
                }
                placeholder="Optional notes..."
              />
            </label>

            {/* SUBMIT */}

            <button
              type="submit"
              className="btn primary"
            >
              {edit
                ? "Update Expense"
                : "Add Expense"}
            </button>

            {/* CANCEL */}

            {edit && (
              <button
                type="button"
                className="btn dark"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </form>

          {/* ==========================
              TRIP EXPENSES
          ========================== */}

          <div className="trip-expenses">

            {trips.map((trip) => {

              // --------------------------
              // GET EXPENSES FOR THIS TRIP
              // --------------------------

              const tripExpenses =
                byTrip[trip._id] || [];

              // --------------------------
              // TOTAL SPENT
              // --------------------------

              const spent =
                tripExpenses.reduce(
                  (total, expense) =>
                    total +
                    Number(
                      expense.amount || 0
                    ),
                  0
                );

              // --------------------------
              // TRIP BUDGET
              // --------------------------

              const budget =
                Number(trip.budget || 0);

              // --------------------------
              // REMAINING BUDGET
              // --------------------------

              const remaining =
                budget - spent;

              return (
                <section
                  className="glass expense-trip"
                  key={trip._id}
                >

                  {/* ======================
                      TRIP HEADER
                  ====================== */}

                  <div className="expense-trip-head">

                    <div>

                      <h2>
                        {trip.destination}
                      </h2>

                      <span className="muted">
                        Budget ₹
                        {budget.toLocaleString()}
                      </span>

                    </div>

                    <b>
                      Spent ₹
                      {spent.toLocaleString()}
                    </b>

                  </div>

                  {/* ======================
                      BUDGET SUMMARY
                  ====================== */}

                  <div className="budget-summary">

                    {/* TOTAL BUDGET */}

                    <div className="budget-item">

                      <span>
                        Total Budget
                      </span>

                      <strong>
                        ₹
                        {budget.toLocaleString()}
                      </strong>

                    </div>

                    {/* TOTAL SPENT */}

                    <div className="budget-item">

                      <span>
                        Total Spent
                      </span>

                      <strong>
                        ₹
                        {spent.toLocaleString()}
                      </strong>

                    </div>

                    {/* REMAINING */}

                    <div
                      className={`budget-item ${
                        remaining < 0
                          ? "over-budget"
                          : "remaining-budget"
                      }`}
                    >

                      <span>
                        Remaining Budget
                      </span>

                      <strong>
                        ₹
                        {remaining.toLocaleString()}
                      </strong>

                    </div>

                  </div>

                  {/* ======================
                      BUDGET STATUS
                  ====================== */}

                  {remaining < 0 && (
                    <div className="budget-warning">

                      ⚠️ Budget exceeded by ₹
                      {Math.abs(
                        remaining
                      ).toLocaleString()}

                    </div>
                  )}

                  {remaining >= 0 &&
                    budget > 0 && (
                      <div className="budget-success">

                        ✓ ₹
                        {remaining.toLocaleString()}
                        {" "}
                        remaining from your
                        trip budget

                      </div>
                    )}

                  {/* ======================
                      EXPENSE LIST
                  ====================== */}

                  {tripExpenses.length === 0 ? (

                    <p className="muted">
                      No expenses yet.
                    </p>

                  ) : (

                    tripExpenses.map(
                      (expense) => (

                        <div
                          className="expense-row"
                          key={expense._id}
                        >

                          {/* DETAILS */}

                          <div>

                            <b>
                              {
                                expense.expenseName
                              }
                            </b>

                            <small>
                              {
                                expense.category
                              }
                              {" • "}
                              Paid by{" "}
                              {
                                expense.paidBy
                              }
                              {" • "}
                              {new Date(
                                expense.date
                              ).toLocaleDateString()}
                            </small>

                          </div>

                          {/* AMOUNT */}

                          <strong>
                            ₹
                            {Number(
                              expense.amount
                            ).toLocaleString()}
                          </strong>

                          {/* ACTIONS */}

                          <div>

                            <button
                              type="button"
                              onClick={() =>
                                startEdit(
                                  expense
                                )
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                remove(
                                  expense._id
                                )
                              }
                            >
                              Delete
                            </button>

                          </div>

                        </div>

                      )
                    )

                  )}

                </section>
              );
            })}

          </div>

        </div>

      </div>
    </main>
  );
}