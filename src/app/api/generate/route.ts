import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const openai = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.OPENAI_API_KEY });
    const { totalDebt, monthlyBudget, debts, goal, interestRate, extraMonthlyPayment, strategy } = await req.json();

    const debtsText = Array.isArray(debts)
      ? debts.map((d: { name: string; balance: string; rate: string; minimum: string; type: string }) =>
          `- ${d.name}: Balance=$${Number(d.balance).toLocaleString()}, Rate=${d.rate}%, Min Payment=$${Number(d.minimum).toLocaleString()} (${d.type || "Credit Card"})`
        ).join("\n")
      : "No debt details provided";

    const prompt = `You are an expert financial advisor specializing in debt management and amortization. Generate a comprehensive debt payoff strategy and amortization schedule.

**Total Debt:** $${totalDebt ? Number(totalDebt).toLocaleString() : "N/A"}
**Monthly Debt Budget:** $${monthlyBudget ? Number(monthlyBudget).toLocaleString() : "N/A"}
**Strategy Preference:** ${strategy || "Avalanche (highest interest first)"}
${interestRate ? `Average Interest Rate: ${interestRate}%` : ""}
${extraMonthlyPayment ? `Extra Monthly Payment: $${Number(extraMonthlyPayment).toLocaleString()}` : ""}
**Financial Goal:** ${goal || "Pay off all debt as fast as possible"}

**Individual Debts:**
${debtsText}

Generate a comprehensive debt payoff report including:
1. **Debt Snapshot** - total debt, average interest rate, minimum monthly payment
2. **Strategy Comparison** - Avalanche vs. Snowball vs. Hybrid approaches with total interest and payoff date for each
3. **Recommended Strategy** - with rationale based on your profile
4. **Monthly Payment Allocation** - how to distribute your $${monthlyBudget ? Number(monthlyBudget).toLocaleString() : "N/A"}/month budget
5. **Payoff Timeline** - month-by-month schedule for each debt using recommended strategy
6. **Amortization Schedules** - detailed tables showing principal vs. interest for top 3 debts
7. **Interest Savings** - how much interest you save vs. minimum payments only
8. **Milestone Tracker** - first debt paid off, halfway point, debt-free date
9. **Credit Score Impact** - how debt payoff affects credit utilization and score
10. **Refinancing Opportunities** - when consolidation or balance transfer makes sense
11. **Behavioral Tips** - how to stay motivated and avoid backsliding

Format as clean markdown with tables. Include specific dates and dollar amounts.`;

    const completion = await openai.chat.completions.create({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 2500 });
    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (error: unknown) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
