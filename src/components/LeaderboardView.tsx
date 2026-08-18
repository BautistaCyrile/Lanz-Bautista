import React, { useEffect } from 'react';
import { LeaderboardEntry } from '../types';
import { Trophy, Medal, Star, Crown } from 'lucide-react';
import confetti from 'canvas-confetti';

interface LeaderboardViewProps {
  leaderboard: LeaderboardEntry[];
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ leaderboard }) => {
  useEffect(() => {
    // Celebratory confetti on leaderboard mount
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  }, []);

  const filteredLeaderboard = leaderboard
    .filter(e => e.role !== 'admin' && (e as any).userRole !== 'admin')
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const top1 = filteredLeaderboard[0];
  const top2 = filteredLeaderboard[1];
  const top3 = filteredLeaderboard[2];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-[#6B0D28] text-xs font-bold shadow-sm">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>Campus Sanitation Excellence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
          School Custodial Leaderboards
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Custodians earn points for completing campus tasks, maintaining inspection streaks, and receiving 5-star EPA compliance ratings!
        </p>
      </div>

      {/* Top 3 Podium */}
      {filteredLeaderboard.length >= 2 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end max-w-2xl mx-auto pt-6 sm:pt-8 px-1">
          {/* 2nd Place */}
          {top2 && (
            <div className="flex flex-col items-center">
              <div className="relative mb-1.5 sm:mb-2">
                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl ${top2.avatarColor} text-white flex items-center justify-center font-bold text-base sm:text-xl shadow-md border-2 border-stone-300`}>
                  {top2.name.charAt(0)}
                </div>
                <div className="absolute -top-2.5 -right-1.5 sm:-top-3 sm:-right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-stone-300 text-stone-800 flex items-center justify-center text-[10px] sm:text-xs font-black shadow">
                  2
                </div>
              </div>
              <p className="text-[11px] sm:text-sm font-bold text-stone-800 text-center truncate w-full px-1">
                {top2.name}
              </p>
              <p className="text-[10px] sm:text-[11px] font-extrabold text-[#6B0D28]">{top2.points} pts</p>

              {/* Podium block */}
              <div className="w-full h-20 sm:h-28 bg-gradient-to-t from-stone-200 to-stone-100 rounded-t-2xl mt-2 sm:mt-3 flex flex-col items-center justify-center border-t-2 border-stone-300 shadow-md">
                <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-stone-400 mb-0.5 sm:mb-1" />
                <span className="text-[10px] sm:text-xs font-bold text-stone-600">Silver</span>
              </div>
            </div>
          )}

          {/* 1st Place (Center & Highest) */}
          {top1 && (
            <div className="flex flex-col items-center -mt-4 sm:-mt-6">
              <div className="relative mb-1.5 sm:mb-2">
                <div className="absolute -top-5 sm:-top-6 left-1/2 -translate-x-1/2 text-amber-500 animate-bounce">
                  <Trophy className="w-6 h-6 sm:w-7 sm:h-7 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                </div>
                <div className={`w-14 h-14 sm:w-20 sm:h-20 rounded-2xl ${top1.avatarColor} text-white flex items-center justify-center font-bold text-lg sm:text-2xl shadow-xl border-2 sm:border-4 border-amber-400`}>
                  {top1.name.charAt(0)}
                </div>
                <div className="absolute -top-2 -right-1.5 sm:-top-2 sm:-right-2 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-amber-400 text-[#4C0519] flex items-center justify-center text-[10px] sm:text-xs font-black shadow-lg">
                  1
                </div>
              </div>
              <p className="text-xs sm:text-base font-extrabold text-[#6B0D28] text-center truncate w-full px-1">
                {top1.name}
              </p>
              <p className="text-[11px] sm:text-sm font-black text-amber-600">{top1.points} pts</p>

              {/* Podium block */}
              <div className="w-full h-28 sm:h-36 bg-gradient-to-t from-amber-200 via-amber-100 to-amber-50 rounded-t-2xl mt-2 sm:mt-3 flex flex-col items-center justify-center border-t-4 border-amber-400 shadow-lg">
                <Crown className="w-5 h-5 sm:w-7 sm:h-7 text-amber-500 mb-0.5 sm:mb-1" />
                <span className="text-[10px] sm:text-xs font-extrabold text-[#6B0D28] uppercase tracking-wider">Champion</span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {top3 && (
            <div className="flex flex-col items-center">
              <div className="relative mb-1.5 sm:mb-2">
                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl ${top3.avatarColor} text-white flex items-center justify-center font-bold text-base sm:text-xl shadow-md border-2 border-amber-700`}>
                  {top3.name.charAt(0)}
                </div>
                <div className="absolute -top-2.5 -right-1.5 sm:-top-3 sm:-right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-800 text-amber-100 flex items-center justify-center text-[10px] sm:text-xs font-black shadow">
                  3
                </div>
              </div>
              <p className="text-[11px] sm:text-sm font-bold text-stone-800 text-center truncate w-full px-1">
                {top3.name}
              </p>
              <p className="text-[10px] sm:text-[11px] font-extrabold text-[#6B0D28]">{top3.points} pts</p>

              {/* Podium block */}
              <div className="w-full h-16 sm:h-20 bg-gradient-to-t from-stone-200 to-amber-50/50 rounded-t-2xl mt-2 sm:mt-3 flex flex-col items-center justify-center border-t-2 border-amber-700/60 shadow-md">
                <Medal className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700 mb-0.5" />
                <span className="text-[10px] sm:text-xs font-bold text-amber-800">Bronze</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Complete Rankings: Mobile Cards + Desktop/Tablet Table */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-stone-900">All Custodians Standings</h3>
          <span className="text-[11px] text-stone-500 font-medium">{filteredLeaderboard.length} staff ranked</span>
        </div>

        {/* Mobile View: Vertical Cards for small screens */}
        <div className="divide-y divide-stone-200 block sm:hidden">
          {filteredLeaderboard.map((entry, idx) => (
            <div key={entry.userId || entry.id || `mob-${idx}`} className="p-3.5 flex items-center justify-between gap-2.5 hover:bg-amber-50/40 transition-colors">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className="shrink-0">
                  {entry.rank === 1 ? (
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-[#4C0519] font-black text-xs flex items-center justify-center shadow-sm">
                      1
                    </span>
                  ) : entry.rank === 2 ? (
                    <span className="w-6 h-6 rounded-full bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center">
                      2
                    </span>
                  ) : entry.rank === 3 ? (
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs flex items-center justify-center">
                      3
                    </span>
                  ) : (
                    <span className="text-stone-400 font-mono text-xs font-bold w-6 text-center block">
                      #{entry.rank}
                    </span>
                  )}
                </div>

                <div className={`w-8 h-8 rounded-xl ${entry.avatarColor} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm`}>
                  {entry.name.charAt(0)}
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-xs text-stone-900 truncate">{entry.name}</p>
                  <p className="text-[10px] text-stone-500 font-mono">@{entry.username}</p>
                  <div className="flex items-center space-x-2 text-[10px] text-stone-600 mt-0.5">
                    <span className="text-emerald-700 font-bold">{entry.tasksCompleted} tasks</span>
                    <span>•</span>
                    <span className="text-amber-700 font-bold">{entry.streak}d streak</span>
                    <span>•</span>
                    <span className="inline-flex items-center text-amber-600 font-bold">
                      <Star className="w-2.5 h-2.5 fill-amber-500 mr-0.5" />
                      {entry.avgRating}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs font-black text-[#6B0D28] bg-amber-100 px-2 py-1 rounded-md border border-amber-300 block">
                  {entry.points} pts
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop & Tablet View: Structured Table */}
        <div className="hidden sm:block overflow-x-auto w-full">
          <table className="w-full text-left text-xs min-w-[540px]">
            <thead className="bg-stone-100 text-stone-600 uppercase tracking-wider text-[10px] border-b border-stone-200 font-bold">
              <tr>
                <th className="py-3 px-4 text-center w-12">Rank</th>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4 text-center">Chores Done</th>
                <th className="py-3 px-4 text-center">Clean Streak</th>
                <th className="py-3 px-4 text-center">Avg Rating</th>
                <th className="py-3 px-4 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filteredLeaderboard.map((entry, idx) => (
                <tr
                  key={entry.userId || entry.id || `row-${idx}`}
                  className="hover:bg-amber-50/40 transition-colors text-stone-800"
                >
                  <td className="py-3.5 px-4 text-center font-bold">
                    {entry.rank === 1 ? (
                      <span className="inline-block w-6 h-6 rounded-full bg-amber-400 text-[#4C0519] font-black text-xs leading-6 shadow-sm">
                        1
                      </span>
                    ) : entry.rank === 2 ? (
                      <span className="inline-block w-6 h-6 rounded-full bg-stone-200 text-stone-800 font-bold text-xs leading-6">
                        2
                      </span>
                    ) : entry.rank === 3 ? (
                      <span className="inline-block w-6 h-6 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs leading-6">
                        3
                      </span>
                    ) : (
                      <span className="text-stone-500 font-mono">#{entry.rank}</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-xl ${entry.avatarColor} text-white flex items-center justify-center font-bold text-xs`}>
                        {entry.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-stone-900">{entry.name}</span>
                          {entry.badges && entry.badges.length > 0 && (
                            <span className="text-[10px] bg-amber-100 text-[#6B0D28] px-2 py-0.5 rounded-full border border-amber-300 font-bold">
                              {entry.badges[0]}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-500 font-mono">@{entry.username}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">
                    {entry.tasksCompleted}
                  </td>

                  <td className="py-3.5 px-4 text-center font-bold text-amber-700">
                    {entry.streak} days 🔥
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center space-x-1 font-bold text-amber-600">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{entry.avgRating}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right font-black text-[#6B0D28] text-sm">
                    {entry.points} pts
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
