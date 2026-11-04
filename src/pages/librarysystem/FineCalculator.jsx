import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, HeartCrack } from 'lucide-react';
import { getDaysOverdue } from '@/constants/getDaysOverdue';
import { pb } from '@/utils/pocketbase';
import Swal from 'sweetalert2';

export default function FineCalculator({ isLate, bookCondition, loanDetailData }) {
  const [totalBiaya, setTotalBiaya] = useState(0);
  const daysOverdue = getDaysOverdue(loanDetailData.dueDate);

  const hasFine = isLate || bookCondition !== 'good';

  useEffect(() => {
      const calculateTotal = async () => {
      try {
        const setting = await pb.collection("settings").getFirstListItem("", {
          fields: 'penalty_fee,fee_damage,fee_lost'
        });
        let total = 0;
        if (isLate) {
          total += daysOverdue > 0 ? daysOverdue * (setting?.penalty_fee || 0) : 0
          if (bookCondition === 'damaged') {
            total += (setting?.fee_damage || 0)
          }; 
          if (bookCondition === 'lost') {
            total += (setting?.fee_lost || 0)
          };
        } else {
          if (bookCondition === 'damaged') {
            total += (setting?.fee_damage || 0)
          }; 
          if (bookCondition === 'lost') {
            total += (setting?.fee_lost || 0)
          };
        }
        setTotalBiaya(total)
      } catch {
        Swal.fire({
          icon: 'error',
          text: 'Gagal menghitung kalkulasi pembayaran!'
        })
      }
    };

    calculateTotal()
  }, [bookCondition, isLate, daysOverdue]);

  return (
    <div className={`p-4 rounded-xl border-2 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors 
      ${bookCondition === 'good' ? 
        'border-emerald-200 text-emerald-900 dark:border-emerald-900/60 dark:text-emerald-200' : bookCondition === 'damaged' ?
        'border-amber-500 text-amber-900 dark:border-amber-900/60 dark:text-amber-200' : 
        'border-rose-500 text-rose-900 dark:border-rose-900/60 dark:text-rose-200'
    }`}>
      <div>
        <div className="flex items-center gap-2 text-sm font-bold">
          {bookCondition === 'good' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          ) : bookCondition === 'damaged' ? (
            <HeartCrack className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          )}
          <span>
            {isLate ? `Status: TERLAMBAT ${daysOverdue} HARI` : 'Status: TEPAT WAKTU'}
            {bookCondition === 'damaged' && ' + BUKU RUSAK'}
            {bookCondition === 'lost' && ' + BUKU HILANG'}
          </span>
        </div>
        <p className="text-xs opacity-75 dark:opacity-85 mt-1">
          {bookCondition === 'lost' ? 'Denda keterlambatan + Biaya ganti rugi penuh.' : 'Sanksi kalkulasi otomatis berdasarkan regulasi perpus.'}
        </p>
      </div>
      <div className="text-left md:text-right w-full md:w-auto">
        <span className="text-xs uppercase font-bold opacity-60 dark:opacity-70 block">Total Denda</span>
        <span className="text-2xl font-black tracking-tight">Rp {(totalBiaya).toLocaleString('id-ID')}</span>
      </div>
    </div>
  );
}
