import React, { memo, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon from '../Icon';
import { profileUrl } from './github';
import useGitHub from './useGitHub';
import { countLabel, describeDay, getContributions, nextDay } from './contributions';
import './contributions.css';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Hovering a date only needs to update the detail line above the grid.
const Heatmap = memo(function Heatmap({ days, selected, onSelect, onPreview }) {
  const cells = useRef([]);
  const scroller = useRef(null);
  const instructions = useId();
  const offset = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const week = index => Math.floor((index + offset) / 7) + 1;

  useLayoutEffect(() => {
    // Start on the selected week without shifting the page on mobile.
    const container = scroller.current;
    const cell = cells.current[selected];
    if (cell.offsetLeft < container.scrollLeft ||
        cell.offsetLeft + cell.offsetWidth > container.scrollLeft + container.clientWidth) {
      container.scrollLeft = cell.offsetLeft - container.clientWidth / 2;
    }
  }, [selected]);

  function move(event, index) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = nextDay(event.key, index, days.length);
    if (target === null) return;
    event.preventDefault();
    cells.current[target].focus({ preventScroll: true });
  }

  return (
    <>
      <p id={instructions} className="sr-only">Up and down move by day. Left and right move by week. Home and End jump to the first and last dates.</p>
      <div className="heat-scroll" ref={scroller}>
        <div className="heat-grid" role="group" aria-label="Daily GitHub contributions" aria-describedby={instructions}
          onPointerLeave={() => onPreview(null)} style={{ '--weeks': week(days.length - 1) }}>
          {days.map((day, i) => day.date.endsWith('-01') && (
            <span key={day.date} aria-hidden="true" style={{ gridColumn: week(i), gridRow: 1 }}>
              {months[Number(day.date.slice(5, 7)) - 1]}
            </span>
          ))}
          {days.map((day, i) => (
            <button type="button" key={day.date} ref={node => { cells.current[i] = node; }}
              className="heat-day" data-level={day.level} tabIndex={selected === i ? 0 : -1}
              style={{ gridColumn: week(i), gridRow: (i + offset) % 7 + 2 }}
              aria-label={describeDay(day)} aria-pressed={selected === i}
              onPointerEnter={event => { if (event.pointerType === 'mouse') onPreview(i); }}
              onPointerLeave={() => onPreview(null)}
              onFocus={() => onSelect(i)} onClick={() => onSelect(i)} onKeyDown={event => move(event, i)} />
          ))}
        </div>
      </div>
      <div className="heat-legend" aria-hidden="true">Less
        {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)} More
      </div>
    </>
  );
});

export default function ContributionCalendar() {
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const [preview, setPreview] = useState(null);
  const calendarId = useId();
  const result = useGitHub(getContributions, year);
  const days = useMemo(() => result?.data?.days.filter(day => day.date <= today) || [], [result, today]);
  const index = selected ?? days.length - 1;
  const active = days[preview ?? index];
  const available = days.length > 0;

  function changeYear(event) {
    setYear(Number(event.target.value));
    setSelected(null);
    setPreview(null);
  }
  const selectDay = useCallback(i => {
    setSelected(i);
    setPreview(null);
  }, []);

  return (
    <div className="contribution-widget">
      <div className="contribution-panel">
        <div className="contribution-head">
          <Icon name="github" size={28} />
          <div role="status" aria-atomic="true">
            {!result ? <span className="calendar-loading">Loading contributions…</span>
              : <strong>{available ? countLabel(result.data.total) : 'Calendar unavailable'}</strong>}
          </div>
          <select aria-label="Contribution year" value={year} onChange={changeYear}>
            {Array.from({ length: 5 }, (_, i) => <option key={i}>{currentYear - i}</option>)}
          </select>
        </div>
        <div className="contribution-detail">
          {active ? <time dateTime={active.date}>{describeDay(active)}</time>
            : result ? <a href={profileUrl}>View on GitHub <Icon name="external" size={15} /></a>
              : <span className="calendar-loading" aria-hidden="true">Loading date</span>}
          <button type="button" aria-expanded={expanded && available} aria-controls={calendarId}
            disabled={!available} onClick={() => { setPreview(null); setExpanded(!expanded); }}>
            <Icon name="calendar" size={17} />{expanded && available ? 'Hide calendar' : 'View calendar'}
          </button>
        </div>
        {result?.stale && <p className="calendar-status" role="status">
          {result.limited ? 'Contribution requests are temporarily limited.' : 'Could not refresh contributions.'}
          {available && ' Showing saved activity.'}
        </p>}
        <div id={calendarId} hidden={!expanded || !available}>
          {expanded && available && <Heatmap days={days} selected={index} onSelect={selectDay} onPreview={setPreview} />}
        </div>
      </div>
    </div>
  );
}
