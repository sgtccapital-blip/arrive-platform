import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { eventStartMs, eventEndMs } from '../lib/eventDates';
import { Calendar, ChevronDown, Check } from 'lucide-react';

export const FilterBar = () => {
  const { 
    selectedCity, 
    setSelectedCity,
    selectedDay,
    setSelectedDay,
    upcomingEvents = [],
    locale 
  } = useApp();

  const isEs = (locale || 'es') === 'es';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Day picker is built from the upcoming events, so it never shows a past week.
  const tz = 'America/Panama';
  const fmt = (ms, opts) => new Intl.DateTimeFormat(isEs ? 'es-PA' : 'en-US', { timeZone: tz, ...opts }).format(ms);
  const dayLabel = (ms) => isEs
    ? `${fmt(ms, { weekday: 'long' })} ${fmt(ms, { day: 'numeric' })} ${fmt(ms, { month: 'short' }).replace('.', '')}`.toUpperCase()
    : `${fmt(ms, { weekday: 'long' })} ${fmt(ms, { month: 'short' })} ${fmt(ms, { day: 'numeric' })}`.toUpperCase();
  const clock = (ms) => fmt(ms, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase().replace(/\s?([AP])\.?\s?M\.?/, ' $1M');

  const byDay = new Map();
  [...upcomingEvents]
    .map((e) => ({ e, start: eventStartMs(e), end: eventEndMs(e) }))
    .filter((x) => x.start !== null && x.e.dayOfWeek)
    .sort((a, b) => a.start - b.start)
    .forEach((x) => {
      const d = byDay.get(x.e.dayOfWeek) || { start: x.start, end: x.end, venues: new Set() };
      d.end = Math.max(d.end, x.end);
      d.venues.add(x.e.location);
      byDay.set(x.e.dayOfWeek, d);
    });
  const days = [...byDay.entries()];
  const first = days[0]?.[1].start;
  const last = days[days.length - 1]?.[1].start;
  const rangeText = first
    ? (first === last ? dayLabel(first) : `${fmt(first, { day: 'numeric' })} - ${dayLabel(last).split(' ').slice(1).join(' ')}`)
    : (isEs ? 'PRÓXIMAMENTE' : 'COMING SOON');

  const dayOptions = [
    { id: 'all', label: isEs ? 'TODOS LOS DÍAS' : 'ALL DAYS', dateText: first ? (isEs ? `Próximos días: ${rangeText}` : `Upcoming: ${rangeText}`) : rangeText, note: isEs ? 'Cartelera completa' : 'All events' },
    ...days.map(([id, d]) => ({
      id,
      label: dayLabel(d.start),
      dateText: `${clock(d.start)} - ${clock(d.end)}`,
      note: [...d.venues].join(' • ')
    }))
  ];

  const getSelectedDayLabel = () => {
    const opt = dayOptions.find((o) => o.id === selectedDay);
    if (!opt || selectedDay === 'all') return isEs ? `TODOS LOS DÍAS (${rangeText})` : `ALL DAYS (${rangeText})`;
    return opt.label;
  };

  return (
    <div className="filter_container_row mobile_filter_scroll">
      {/* Venue Buttons (separa por lugar) */}
      <div className="venue_filter_group" role="tablist" aria-label={isEs ? 'Filtrar por sede' : 'Filter by venue'}>
        <button
          type="button"
          className={`btn_venue ${selectedCity === 'all' ? 'active w--current' : ''}`}
          onClick={() => setSelectedCity('all')}
        >
          {isEs ? 'TODOS LOS EVENTOS' : 'ALL EVENTS'}
        </button>

        <button
          type="button"
          className={`btn_venue ${selectedCity === 'furia' ? 'active w--current' : ''}`}
          onClick={() => setSelectedCity('furia')}
        >
          FURIA CLUB
        </button>

        <button
          type="button"
          className={`btn_venue ${selectedCity === 'terraplen' ? 'active w--current' : ''}`}
          onClick={() => setSelectedCity('terraplen')}
        >
          TERRAPLÉN
        </button>

        <button
          type="button"
          className={`btn_venue ${selectedCity === 'piano' || selectedCity === 'piano-bar' ? 'active w--current' : ''}`}
          onClick={() => setSelectedCity('piano')}
        >
          PIANO BAR
        </button>

        <button
          type="button"
          className={`btn_venue ${selectedCity === 'rosalia' || selectedCity === 'la-rosalia' ? 'active w--current' : ''}`}
          onClick={() => setSelectedCity('rosalia')}
        >
          LA ROSALÍA
        </button>
      </div>

      {/* Days of the Week Luxury Dropdown Filter */}
      <div 
        ref={dropdownRef}
        className="day_dropdown_wrapper"
      >
        <button
          type="button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          aria-haspopup="listbox"
          aria-expanded={isDropdownOpen}
          aria-label="Filtrar eventos por día de la semana"
          className={`day_dropdown_trigger ${selectedDay !== 'all' ? 'is_active' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={14} color={selectedDay !== 'all' ? '#ffffff' : '#FF0000'} style={{ flexShrink: 0 }} />
            <span style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase'
            }}>
              {getSelectedDayLabel()}
            </span>
          </div>

          <ChevronDown 
            size={14} 
            color="rgba(255,255,255,0.7)" 
            style={{ 
              transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
              flexShrink: 0
            }} 
          />
        </button>

        {/* Floating Dropdown Menu */}
        {isDropdownOpen && (
          <>
            <div 
              className="day_dropdown_backdrop" 
              onClick={() => setIsDropdownOpen(false)} 
              aria-hidden="true"
            />
            <div 
              role="listbox"
              className="day_dropdown_menu"
            >
            <div className="day_dropdown_header">
              {isEs ? 'Filtrar por Día de la Semana:' : 'Filter by Day of the Week:'}
            </div>

            {dayOptions.map((opt) => {
              const isSelected = selectedDay === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedDay(opt.id);
                    setIsDropdownOpen(false);
                  }}
                  className={`day_dropdown_item ${isSelected ? 'selected' : ''}`}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase'
                    }}>
                      {opt.label}
                    </span>
                    <span style={{
                      fontSize: '0.65rem',
                      color: isSelected ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.5)'
                    }}>
                      {opt.note}
                    </span>
                  </div>

                  {isSelected && (
                    <Check size={14} color="#ffffff" style={{ flexShrink: 0, marginLeft: '6px' }} />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
      </div>
    </div>
  );
};

export default FilterBar;
