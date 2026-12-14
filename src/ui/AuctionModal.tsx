import React, { useEffect, useState } from 'react';
import { X, RefreshCw, Gavel, Sparkles, CheckCircle2, Circle, Award } from 'lucide-react';
import {
  CAR_SPECS,
  ENGINE_SPECS,
  RIM_CATALOG,
  calculateCarValuation,
  checkContractMatch,
  useGarageStore,
} from '../store';

export const AuctionModal: React.FC = () => {
  const open = useGarageStore((s) => s.auctionModalOpen);
  const initialView = useGarageStore((s) => s.auctionInitialView);
  const setOpen = useGarageStore((s) => s.setAuctionModalOpen);
  const cash = useGarageStore((s) => s.cash);
  const activeCar = useGarageStore((s) => s.activeCar);
  const auctionLots = useGarageStore((s) => s.auctionLots);
  const contracts = useGarageStore((s) => s.contracts);
  const refreshAuctions = useGarageStore((s) => s.refreshAuctions);
  const tickAuctions = useGarageStore((s) => s.tickAuctions);
  const placeBid = useGarageStore((s) => s.placeBid);
  const buyLotNow = useGarageStore((s) => s.buyLotNow);
  const deliverContract = useGarageStore((s) => s.deliverContract);

  const [tab, setTab] = useState<'auctions' | 'contracts'>(initialView);

  useEffect(() => {
    setTab(initialView);
  }, [initialView, open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => tickAuctions(), 1000);
    return () => window.clearInterval(timer);
  }, [open, tickAuctions]);

  if (!open) return null;

  const activeVal = calculateCarValuation(activeCar);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl border border-white/15 bg-[#0e121b] text-slate-100 shadow-2xl overflow-hidden">
        {/* Шапка терминала */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 border-b border-white/10 bg-[#131824]">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-lg font-bold tracking-wide text-amber-400 whitespace-nowrap">
              АУКЦИОН ЯПОНИИ И ЗАКАЗЫ
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-black/40 border border-white/10">
              <button
                onClick={() => setTab('auctions')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'auctions'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Лоты USS ({auctionLots.length})
              </button>
              <button
                onClick={() => setTab('contracts')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'contracts'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                VIP-Заказы ({contracts.length})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Ваш баланс</div>
              <div className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                ¥{cash.toLocaleString('ru-RU')}
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
              aria-label="Закрыть окно"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Контент */}
        <div className="flex-1 overflow-y-auto jdm-scroll p-4 space-y-4">
          {tab === 'auctions' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <p className="text-xs text-slate-400">
                  Живые торги в Осаке и редкие находки из закрытых ангаров. После покупки прошлое авто попадёт в свободный слот шоурума.
                </p>
                <button
                  onClick={refreshAuctions}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Обновить лоты
                </button>
              </div>

              {auctionLots.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Все текущие лоты выкуплены. Нажмите «Обновить лоты», чтобы получить свежий завоз из Японии.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {auctionLots.map((lot) => {
                    const spec = CAR_SPECS[lot.carId];
                    const eng = ENGINE_SPECS[lot.presetEngine];
                    const mins = Math.floor(lot.secondsLeft / 60);
                    const secs = lot.secondsLeft % 60;
                    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

                    return (
                      <div
                        key={lot.lotId}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                          lot.isBarnFind
                            ? 'border-amber-500/60 bg-amber-950/20'
                            : 'border-white/10 bg-[#141926]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              {lot.isBarnFind && (
                                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 mb-1">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {lot.barnFindTag}
                                </div>
                              )}
                              <h3 className="font-display text-base font-bold text-white">
                                {lot.title}
                              </h3>
                              <div className="text-xs text-slate-400">
                                Кузов {spec.chassisCode} · {spec.year} г. · {eng.id}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-[11px] text-slate-400">Аукц. лист</div>
                              <div className="font-mono text-base font-bold text-amber-400">
                                Оценка {lot.grade}
                              </div>
                            </div>
                          </div>

                          {/* Таблица аукционного листа */}
                          <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-black/35 p-2.5 text-xs border border-white/5">
                            <div>
                              <div className="text-slate-400 text-[11px]">Пробег</div>
                              <div className="font-mono font-semibold text-slate-100 tabular-nums">
                                {lot.mileageKm.toLocaleString('ru-RU')} км
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-400 text-[11px]">Ржавчина</div>
                              <div
                                className={`font-mono font-semibold tabular-nums ${
                                  lot.rustPercent > 60
                                    ? 'text-rose-400'
                                    : lot.rustPercent > 35
                                    ? 'text-amber-400'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {lot.rustPercent}%
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-400 text-[11px]">Ресурс ДВС</div>
                              <div className="font-mono font-semibold text-cyan-300 tabular-nums">
                                {lot.engineHealth}%
                              </div>
                            </div>
                          </div>

                          <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                            {lot.inspectorNoteRu}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-white/10 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <span className="text-slate-400">Текущая ставка: </span>
                              <span className="font-mono font-bold text-white tabular-nums">
                                ¥{lot.currentBid.toLocaleString('ru-RU')}
                              </span>
                            </div>
                            <div className="font-mono text-amber-300 tabular-nums">
                              Осталось {timeStr}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => placeBid(lot.lotId)}
                              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                            >
                              <Gavel className="w-3.5 h-3.5 text-amber-400" />
                              Ставка +¥50к
                            </button>
                            <button
                              onClick={() => buyLotNow(lot.lotId)}
                              className="py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 transition-colors tabular-nums"
                            >
                              Выкуп ¥{lot.buyNowPrice.toLocaleString('ru-RU')}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <p className="text-xs text-slate-400">
                  Выполните все требования заказчика на текущей машине в боксе, чтобы получить +50% VIP-бонус к цене.
                </p>
                <div className="text-xs text-slate-300">
                  Текущая оценка авто:{' '}
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">
                    ¥{activeVal.toLocaleString('ru-RU')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {contracts.map((contract) => {
                  const match = checkContractMatch(activeCar, contract);
                  const reqSpec = CAR_SPECS[contract.requiredCarId];
                  const reqRim = contract.requiredRimStyle
                    ? RIM_CATALOG.find((r) => r.id === contract.requiredRimStyle)?.name
                    : null;
                  const vipPayout = Math.round(activeVal * (1 + contract.rewardBonusPct / 100));

                  return (
                    <div
                      key={contract.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                        match.allMatched
                          ? 'border-emerald-500/60 bg-emerald-950/20'
                          : 'border-white/10 bg-[#141926]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs text-cyan-400 font-semibold">
                              {contract.clientName} · {contract.districtRu}
                            </div>
                            <h3 className="font-display text-sm font-bold text-white mt-0.5 leading-snug">
                              {contract.summaryRu}
                            </h3>
                          </div>
                          <Award className="w-5 h-5 text-amber-400 shrink-0" />
                        </div>

                        <div className="mt-3 space-y-1.5 text-xs">
                          <CheckRow ok={match.carMatch} label={`Модель: ${reqSpec.name}`} />
                          <CheckRow ok={match.hpMatch} label={`Мощность: от ${contract.minHp} л.с.`} />
                          <CheckRow
                            ok={match.camberMatch}
                            label={`Развал: не менее ${contract.maxCamberDeg}°`}
                          />
                          {reqRim && <CheckRow ok={match.rimMatch} label={`Диски: ${reqRim}`} />}
                          {contract.requireVinyl && (
                            <CheckRow ok={match.vinylMatch} label="Нанесён винил / наклейка" />
                          )}
                          {contract.requireZeroRust && (
                            <CheckRow ok={match.rustMatch} label="Кузов полностью без ржавчины" />
                          )}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                        <div className="text-xs">
                          <span className="text-slate-400">VIP-выплата (+50%): </span>
                          <span className="font-mono font-bold text-emerald-400 tabular-nums">
                            {match.carMatch ? `¥${vipPayout.toLocaleString('ru-RU')}` : '+50% к цене'}
                          </span>
                        </div>
                        <button
                          onClick={() => deliverContract(contract.id)}
                          disabled={!match.allMatched}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                            match.allMatched
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                              : 'bg-white/5 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          Сдать заказ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CheckRow: React.FC<{ ok: boolean; label: string }> = ({ ok, label }) => (
  <div className={`flex items-center gap-2 ${ok ? 'text-emerald-300' : 'text-slate-400'}`}>
    {ok ? (
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
    ) : (
      <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
    )}
    <span>{label}</span>
  </div>
);
