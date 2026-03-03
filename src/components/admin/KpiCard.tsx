"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  change: number;
  icon: LucideIcon;
  prefix?: string;
}

export function KpiCard({ title, value, change, icon: Icon, prefix = "" }: KpiCardProps) {
  const isPositive = change >= 0;

  return (
    <Card className="bg-white shadow-sm border-0">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="mt-2 text-3xl font-bold text-keza-navy-800">
              {prefix}{value}
            </p>
            <div className="mt-2 flex items-center gap-1">
              {isPositive ? (
                <ArrowUpRight className="h-4 w-4 text-green-600" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-500" />
              )}
              <span
                className={cn(
                  "text-sm font-medium",
                  isPositive ? "text-green-600" : "text-red-500"
                )}
              >
                {isPositive ? "+" : ""}
                {change}%
              </span>
              <span className="text-sm text-gray-400 ml-1">From Last Period</span>
            </div>
          </div>
          <div className="rounded-full bg-keza-navy-50 p-3">
            <Icon className="h-5 w-5 text-keza-navy-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
