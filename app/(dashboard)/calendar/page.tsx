'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User, Cake } from 'lucide-react';
import type { Birthday } from '@/lib/types';
import { formatBirthdayDisplay } from '@/lib/birthdays/calculations';
import Link from 'next/link';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    const fetchBirthdays = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/calendar?month=${currentMonth + 1}&year=${currentYear}`);
        if (res.ok) {
          const data = await res.json();
          setBirthdays(data.birthdays || []);
        }
      } catch (error) {
        console.error('Failed to fetch calendar birthdays', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBirthdays();
  }, [currentMonth, currentYear]);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDate(null);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(null);
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const calendarDays = [];
  
  // Previous month days
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push({
      day: daysInPrevMonth - firstDayOfMonth + i + 1,
      isCurrentMonth: false,
      date: new Date(currentYear, currentMonth - 1, daysInPrevMonth - firstDayOfMonth + i + 1)
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(currentYear, currentMonth, i)
    });
  }

  // Next month days to complete grid (42 cells = 6 weeks)
  const remainingDays = 42 - calendarDays.length;
  for (let i = 1; i <= remainingDays; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(currentYear, currentMonth + 1, i)
    });
  }

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const getBirthdaysForDate = (date: Date) => {
    return birthdays.filter(b => {
      const [y, m, d] = b.birth_date.split('-').map(Number);
      // Handle Feb 29 for non-leap years
      const isLeapYear = (year: number) => ((year % 4 == 0) && (year % 100 != 0)) || (year % 400 == 0);
      let targetMonth = m - 1;
      let targetDay = d;
      
      if (targetMonth === 1 && targetDay === 29 && !isLeapYear(date.getFullYear())) {
        targetDay = 28; // fallback to Feb 28
      }
      
      return targetMonth === date.getMonth() && targetDay === date.getDate();
    });
  };

  const selectedDateBirthdays = selectedDate ? getBirthdaysForDate(selectedDate) : [];

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <CalendarIcon className="w-6 h-6 mr-2 text-primary-600" />
          Calendar
        </h1>
        <div className="flex items-center space-x-2">
          <button onClick={handleToday} className="px-3 py-1 text-sm font-medium border rounded-md hover:bg-slate-50 dark:hover:bg-slate-800">
            Today
          </button>
          <div className="flex items-center space-x-1 border rounded-md p-1">
            <button onClick={handlePrevMonth} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-2 font-medium min-w-[120px] text-center">
              {monthNames[currentMonth]} {currentYear}
            </span>
            <button onClick={handleNextMonth} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            {dayNames.map(day => (
              <div key={day} className="py-3 text-center text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 flex-1 auto-rows-fr">
            {loading ? (
              <div className="col-span-7 flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : (
              calendarDays.map((cell, idx) => {
                const dayBirthdays = getBirthdaysForDate(cell.date);
                const isSelected = selectedDate && cell.date.getTime() === selectedDate.getTime();
                
                return (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedDate(cell.date)}
                    className={`
                      border-b border-r border-slate-100 dark:border-slate-800/50 p-2 min-h-[100px] cursor-pointer transition-colors relative
                      ${!cell.isCurrentMonth ? 'bg-slate-50/50 dark:bg-slate-900/50 text-slate-400' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80'}
                      ${isSelected ? 'ring-2 ring-inset ring-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : ''}
                      ${(idx + 1) % 7 === 0 ? 'border-r-0' : ''}
                    `}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`
                        inline-flex items-center justify-center w-7 h-7 text-sm rounded-full
                        ${isToday(cell.date) ? 'bg-primary-600 text-white font-bold' : ''}
                      `}>
                        {cell.day}
                      </span>
                      {dayBirthdays.length > 0 && (
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                          {dayBirthdays.length}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-1 space-y-1 overflow-y-auto max-h-[60px] hidden md:block">
                      {dayBirthdays.map((b, bIdx) => (
                        <div key={bIdx} className="text-xs truncate px-1 py-0.5 rounded bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300">
                          {b.full_name}
                        </div>
                      ))}
                    </div>
                    {/* Mobile indicator dots */}
                    <div className="mt-1 flex flex-wrap gap-1 md:hidden">
                      {dayBirthdays.map((_, bIdx) => (
                        <div key={bIdx} className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 flex flex-col h-full max-h-[600px]">
          <h3 className="font-semibold text-lg border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            {selectedDate ? (
              <span>Birthdays on {monthNames[selectedDate.getMonth()]} {selectedDate.getDate()}</span>
            ) : (
              <span>Select a Date</span>
            )}
          </h3>

          <div className="flex-1 overflow-y-auto">
            {!selectedDate ? (
              <div className="text-center text-slate-500 py-10 flex flex-col items-center">
                <CalendarIcon className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
                <p>Click on any date in the calendar to view birthdays</p>
              </div>
            ) : selectedDateBirthdays.length === 0 ? (
              <div className="text-center text-slate-500 py-10">
                <p>No birthdays on this date.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDateBirthdays.map(b => (
                  <div key={b.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-lg hover:border-primary-200 transition-colors bg-slate-50 dark:bg-slate-800/30">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-700 dark:text-primary-300 mr-3">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">{b.full_name}</p>
                          <p className="text-xs text-slate-500 capitalize">{b.relationship || 'Friend'}</p>
                        </div>
                      </div>
                    </div>
                    {b.birth_year_known && (
                      <div className="mt-3 text-sm flex items-center text-slate-600 dark:text-slate-400">
                        <Cake className="w-4 h-4 mr-1.5 text-accent-500" />
                        Turns {selectedDate.getFullYear() - parseInt(b.birth_date.split('-')[0])} this year
                      </div>
                    )}
                    <Link href={`/birthdays/${b.id}`} className="mt-3 block text-center w-full py-1.5 text-xs font-medium text-primary-600 border border-primary-200 rounded hover:bg-primary-50 dark:hover:bg-primary-900/20 dark:border-primary-800 dark:text-primary-400 transition-colors">
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
