"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings, Shield, Bell, Globe } from "lucide-react";

const settingsSections = [
  {
    title: "Platform Configuration",
    icon: Globe,
    items: [
      { label: "Platform Name", value: "Keza" },
      { label: "Default Currency", value: "KES" },
      { label: "Min Investment Amount", value: "KES 1,000" },
      { label: "Platform Fee", value: "2.5%" },
    ],
  },
  {
    title: "Security Settings",
    icon: Shield,
    items: [
      { label: "Two-Factor Authentication", value: "Enabled" },
      { label: "Session Timeout", value: "30 minutes" },
      { label: "Password Policy", value: "Strong (8+ chars, mixed)" },
      { label: "Login Attempts Before Lockout", value: "5" },
    ],
  },
  {
    title: "Notification Preferences",
    icon: Bell,
    items: [
      { label: "New Campaign Submissions", value: "Email + In-App" },
      { label: "KYC Pending Reviews", value: "Email" },
      { label: "Fraud Alerts", value: "Email + SMS" },
      { label: "System Alerts", value: "In-App" },
    ],
  },
];

export default function AdminSettingsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="h-6 w-6" />
          Settings
        </h1>
        <p className="text-muted-foreground">Platform configuration and preferences</p>
      </div>

      {settingsSections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <section.icon className="h-5 w-5" />
              {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {section.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <Badge variant="secondary">{item.value}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
