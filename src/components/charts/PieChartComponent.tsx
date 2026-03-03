"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PieChartComponentProps {
  data: Record<string, unknown>[];
  dataKey: string;
  nameKey: string;
  colors?: string[];
  title?: string;
  height?: number;
}

const DEFAULT_COLORS = [
  "#1B2A4A",
  "#3F51B5",
  "#66BB6A",
  "#F9A825",
  "#EF5350",
  "#AB47BC",
  "#26C6DA",
  "#8D6E63",
];

export function PieChartComponent({
  data,
  dataKey,
  nameKey,
  colors = DEFAULT_COLORS,
  title,
  height = 300,
}: PieChartComponentProps) {
  return (
    <Card className="bg-white shadow-sm border-0">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold text-keza-navy-800">
            {title}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey={dataKey}
              nameKey={nameKey}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              formatter={(value: string) => (
                <span className="text-sm text-gray-600">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
