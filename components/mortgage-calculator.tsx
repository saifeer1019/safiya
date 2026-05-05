"use client"

import { useState, useMemo } from "react"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Calculator } from "lucide-react"

interface Props {
  price?: number
}

export default function MortgageCalculator({ price = 500000 }: Props) {
  const [homePrice, setHomePrice] = useState(price)
  const [downPct, setDownPct] = useState(20)
  const [rate, setRate] = useState(6.5)
  const [termYears, setTermYears] = useState(30)

  const { monthly, principal, totalInterest, downPayment } = useMemo(() => {
    const downPayment = homePrice * (downPct / 100)
    const principal = homePrice - downPayment
    const monthlyRate = rate / 100 / 12
    const n = termYears * 12
    const monthly =
      monthlyRate === 0
        ? principal / n
        : (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
          (Math.pow(1 + monthlyRate, n) - 1)
    const totalInterest = monthly * n - principal
    return { monthly, principal, totalInterest, downPayment }
  }, [homePrice, downPct, rate, termYears])

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-1">
        <Calculator className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold text-foreground">Mortgage Calculator</h3>
      </div>

      {/* Home Price */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <Label className="text-sm font-medium">Home Price</Label>
          <span className="text-sm font-semibold text-primary">{fmt(homePrice)}</span>
        </div>
        <Slider
          min={50000}
          max={5000000}
          step={10000}
          value={[homePrice]}
          onValueChange={([v]) => setHomePrice(v)}
        />
      </div>

      {/* Down Payment */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <Label className="text-sm font-medium">Down Payment</Label>
          <span className="text-sm font-semibold text-primary">
            {downPct}% ({fmt(downPayment)})
          </span>
        </div>
        <Slider
          min={3}
          max={50}
          step={1}
          value={[downPct]}
          onValueChange={([v]) => setDownPct(v)}
        />
      </div>

      {/* Interest Rate */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <Label className="text-sm font-medium">Interest Rate</Label>
          <span className="text-sm font-semibold text-primary">{rate.toFixed(1)}%</span>
        </div>
        <Slider
          min={2}
          max={15}
          step={0.1}
          value={[rate]}
          onValueChange={([v]) => setRate(parseFloat(v.toFixed(1)))}
        />
      </div>

      {/* Loan Term */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Loan Term</Label>
        <div className="flex gap-2">
          {[10, 15, 20, 30].map((y) => (
            <button
              key={y}
              onClick={() => setTermYears(y)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition ${
                termYears === y
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {y}yr
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      <div className="bg-primary/10 rounded-xl p-4 space-y-3 border border-primary/20">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Estimated Monthly Payment</p>
          <p className="text-3xl font-bold text-primary">
            {fmt(monthly)}
            <span className="text-base font-normal">/mo</span>
          </p>
        </div>
        <div className="border-t border-primary/20 pt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Loan Amount</p>
            <p className="font-semibold">{fmt(principal)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Interest</p>
            <p className="font-semibold">{fmt(totalInterest)}</p>
          </div>
        </div>
        <p className="text-xs text-center text-muted-foreground">
          *Estimate only, excludes taxes &amp; insurance
        </p>
      </div>
    </div>
  )
}
