import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import './TripFund.css';

export default function TripFund() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);

  const [fund, setFund] = useState({
    contribution: 0,
    collector: '',
    members: []
  });

  const [summary, setSummary] = useState({
    expected: 0,
    collected: 0,
    pending: 0,
    spent: 0,
    remaining: 0
  });

  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);


  // =========================
  // LOAD TRIP FUND
  // =========================
  const load = async () => {
    try {
      setLoading(true);
      setError('');

      const [tripData, fundData] = await Promise.all([
        api('/trips/' + tripId),
        api('/funds/' + tripId)
      ]);

      // Trip data
      setTrip(tripData.trip || tripData);

      // Fund data
      if (fundData.fund) {
        setFund({
          contribution: Number(
            fundData.fund.contribution || 0
          ),

          collector:
            fundData.fund.collector || '',

          members:
            Array.isArray(fundData.fund.members)
              ? fundData.fund.members
              : []
        });
      }

      // Summary
      setSummary({
        expected: Number(
          fundData.summary?.expected || 0
        ),

        collected: Number(
          fundData.summary?.collected || 0
        ),

        pending: Number(
          fundData.summary?.pending || 0
        ),

        spent: Number(
          fundData.summary?.spent || 0
        ),

        remaining: Number(
          fundData.summary?.remaining || 0
        )
      });

    } catch (e) {
      console.error('Trip Fund Error:', e);

      setError(
        e.message || 'Unable to load Trip Fund'
      );
    } finally {
      setLoading(false);
    }
  };


  // =========================
  // LOAD ON PAGE OPEN
  // =========================
  useEffect(() => {
    if (tripId) {
      load();
    }
  }, [tripId]);


  // =========================
  // ADD MEMBER
  // =========================
  const add = () => {
    const newName = name.trim();

    if (!newName) {
      return;
    }

    const alreadyExists =
      fund.members.some(
        member =>
          member.name.toLowerCase() ===
          newName.toLowerCase()
      );

    if (alreadyExists) {
      setError('Member already exists');
      return;
    }

    setFund({
      ...fund,

      members: [
        ...fund.members,
        {
          name: newName,
          paid: false
        }
      ]
    });

    setName('');
    setError('');
  };


  // =========================
  // SAVE FUND
  // =========================
  const save = async () => {
    try {
      setSaving(true);
      setError('');

      if (!fund.members.length) {
        setError(
          'Please add at least one member'
        );
        return;
      }

      if (!fund.collector) {
        setError(
          'Please select a fund collector'
        );
        return;
      }

      const contribution =
        Number(fund.contribution || 0);

      if (contribution < 0) {
        setError(
          'Contribution cannot be negative'
        );
        return;
      }

      const data = await api(
        '/funds/' + tripId,
        {
          method: 'PUT',

          body: JSON.stringify({
            contribution,
            collector: fund.collector,
            members: fund.members
          })
        }
      );

      if (data.fund) {
        setFund({
          contribution:
            Number(
              data.fund.contribution || 0
            ),

          collector:
            data.fund.collector || '',

          members:
            Array.isArray(data.fund.members)
              ? data.fund.members
              : []
        });
      }

      if (data.summary) {
        setSummary({
          expected:
            Number(
              data.summary.expected || 0
            ),

          collected:
            Number(
              data.summary.collected || 0
            ),

          pending:
            Number(
              data.summary.pending || 0
            ),

          spent:
            Number(
              data.summary.spent || 0
            ),

          remaining:
            Number(
              data.summary.remaining || 0
            )
        });
      }

      // Reload latest data
      await load();

    } catch (e) {
      console.error('Save Fund Error:', e);

      setError(
        e.message || 'Unable to save fund'
      );
    } finally {
      setSaving(false);
    }
  };


  // =========================
  // TOGGLE PAID / PENDING
  // =========================
  const toggle = memberName => {
    setFund({
      ...fund,

      members: fund.members.map(member =>
        member.name === memberName
          ? {
              ...member,
              paid: !member.paid
            }
          : member
      )
    });
  };


  // =========================
  // REMOVE MEMBER
  // =========================
  const remove = memberName => {
    setFund({
      ...fund,

      members: fund.members.filter(
        member =>
          member.name !== memberName
      ),

      collector:
        fund.collector === memberName
          ? ''
          : fund.collector
    });
  };


  // =========================
  // LOCAL CALCULATIONS
  // =========================
  const contribution =
    Number(fund.contribution || 0);

  const expected =
    fund.members.length *
    contribution;

  const collected =
    fund.members.filter(
      member => member.paid
    ).length *
    contribution;

  const pending =
    expected - collected;

  const spent =
    Number(summary.spent || 0);

  const remaining =
    collected - spent;


  // =========================
  // LOADING SCREEN
  // =========================
  if (loading) {
    return (
      <main className="page">
        <div className="container">
          <div className="glass fund-card">
            <h2>Loading Trip Fund...</h2>
          </div>
        </div>
      </main>
    );
  }


  // =========================
  // PAGE
  // =========================
  return (
    <main className="page">

      <div className="container">

        {/* ERROR */}
        {error && (
          <div className="error">
            {error}
          </div>
        )}


        {trip && (
          <>

            {/* =========================
                HEADER
            ========================= */}
            <div className="fund-head">

              <div>

                <Link
                  to="/dashboard"
                  className="back"
                >
                  ← Dashboard
                </Link>

                <span className="eyebrow">
                  TRIP FUND
                </span>

                <h1>
                  {trip.destination}
                </h1>

                <p className="muted">
                  Collect a fixed contribution
                  and manage common spending.
                </p>

              </div>


              <Link
                className="btn dark"
                to="/expenses"
              >
                View Expenses
              </Link>

            </div>


            {/* =========================
                FUND SETUP
            ========================= */}
            <section className="glass fund-card">

              <h2>
                Fund setup
              </h2>


              <div className="form two">

                {/* CONTRIBUTION */}
                <label>
                  Contribution per person (₹)

                  <input
                    type="number"
                    min="0"
                    value={fund.contribution}
                    onChange={e =>
                      setFund({
                        ...fund,

                        contribution:
                          Number(
                            e.target.value
                          )
                      })
                    }
                  />

                </label>


                {/* COLLECTOR */}
                <label>
                  Fund collector

                  <select
                    value={fund.collector}
                    onChange={e =>
                      setFund({
                        ...fund,

                        collector:
                          e.target.value
                      })
                    }
                  >

                    <option value="">
                      Select collector
                    </option>

                    {fund.members.map(
                      member => (
                        <option
                          key={member.name}
                          value={member.name}
                        >
                          {member.name}
                        </option>
                      )
                    )}

                  </select>

                </label>

              </div>


              {/* =========================
                  ADD MEMBER
              ========================= */}
              <div className="add-member">

                <input
                  placeholder="Member name"
                  value={name}
                  onChange={e =>
                    setName(e.target.value)
                  }
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      add();
                    }
                  }}
                />

                <button
                  className="btn primary"
                  onClick={add}
                >
                  + Add member
                </button>

              </div>


              {/* =========================
                  SAVE
              ========================= */}
              <button
                className="btn dark"
                onClick={save}
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : 'Save Fund'}
              </button>

            </section>


            {/* =========================
                SUMMARY
            ========================= */}
            <div className="fund-summary">

              <div className="glass stat">
                <small>
                  Expected
                </small>

                <b>
                  ₹{expected.toLocaleString()}
                </b>
              </div>


              <div className="glass stat">
                <small>
                  Collected
                </small>

                <b>
                  ₹{collected.toLocaleString()}
                </b>
              </div>


              <div className="glass stat">
                <small>
                  Pending
                </small>

                <b>
                  ₹{pending.toLocaleString()}
                </b>
              </div>


              <div className="glass stat">
                <small>
                  Spent
                </small>

                <b>
                  ₹{spent.toLocaleString()}
                </b>
              </div>


              <div className="glass stat">
                <small>
                  Remaining
                </small>

                <b>
                  ₹{remaining.toLocaleString()}
                </b>
              </div>

            </div>


            {/* =========================
                MEMBERS
            ========================= */}
            <section className="glass members-card">

              <div className="section-title">

                <h2>
                  Member contributions
                </h2>

                <span>
                  {fund.members.length}{' '}
                  members
                </span>

              </div>


              {!fund.members.length ? (

                <p className="muted">
                  Add members above.
                </p>

              ) : (

                fund.members.map(member => (

                  <div
                    className="member-row"
                    key={member.name}
                  >

                    <div>

                      <span className="avatar">
                        {member.name
                          .charAt(0)
                          .toUpperCase()}
                      </span>

                      <b>
                        {member.name}
                      </b>


                      {member.name ===
                        fund.collector && (

                        <small>
                          {' '}
                          Collector
                        </small>

                      )}

                    </div>


                    <div className="member-buttons">

                      {/* PAID / PENDING */}
                      <button
                        className={
                          member.paid
                            ? 'paid'
                            : 'pending'
                        }
                        onClick={() =>
                          toggle(
                            member.name
                          )
                        }
                      >
                        {member.paid
                          ? '✓ Paid'
                          : 'Pending'}
                      </button>


                      {/* REMOVE */}
                      <button
                        onClick={() =>
                          remove(
                            member.name
                          )
                        }
                      >
                        Remove
                      </button>

                    </div>

                  </div>

                ))

              )}

            </section>

          </>
        )}

      </div>

    </main>
  );
}