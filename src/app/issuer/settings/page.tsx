"use client";
import { useState, useEffect } from "react";
import {
  Building2,
  User,
  Bell,
  Save,
  Globe,
  Mail,
  Phone,
  MapPin,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/lib/stores/authStore";
import { useUpdateProfile, useChangePassword } from "@/lib/hooks/useAuth";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/lib/hooks/useNotifications";

export default function IssuerSettingsPage() {
  const { user } = useAuthStore();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const { data: notifPrefs } = useNotificationPreferences();
  const updateNotifMutation = useUpdateNotificationPreferences();

  // Company Profile State
  const [companyName, setCompanyName] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [companyCity, setCompanyCity] = useState("");
  const [companyCountry, setCompanyCountry] = useState("Kenya");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [industry, setIndustry] = useState("");

  // Account Settings State
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  // Password state
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");

  // Notification Preferences
  const [emailNewInvestment, setEmailNewInvestment] = useState(notifPrefs?.emailNotifications ?? true);
  const [emailCampaignUpdate, setEmailCampaignUpdate] = useState(notifPrefs?.campaignUpdates ?? true);
  const [emailInvestorQuestion, setEmailInvestorQuestion] = useState(notifPrefs?.investmentAlerts ?? true);
  const [emailStatusChange, setEmailStatusChange] = useState(notifPrefs?.pushNotifications ?? true);
  const [emailWeeklyReport, setEmailWeeklyReport] = useState(notifPrefs?.marketingEmails ?? false);
  const [smsNewInvestment, setSmsNewInvestment] = useState(true);
  const [smsCampaignMilestone, setSmsCampaignMilestone] = useState(true);

  // Sync profile fields after Zustand hydration
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName ?? "");
      setEmail(user.email ?? "");
      setPhone(user.phone ?? "");
    }
  }, [user]);

  const handleSaveCompany = () => {
    updateProfileMutation.mutate({ bio: companyDescription });
  };

  const handleSaveAccount = () => {
    updateProfileMutation.mutate({ firstName, lastName, phone });
  };

  const handleChangePassword = () => {
    setPwError("");
    if (newPw !== confirmPw) { setPwError("Passwords do not match."); return; }
    if (newPw.length < 8) { setPwError("Password must be at least 8 characters."); return; }
    changePasswordMutation.mutate(
      { currentPassword: currentPw, newPassword: newPw },
      { onSuccess: () => { setCurrentPw(""); setNewPw(""); setConfirmPw(""); } }
    );
  };

  const handleSaveNotifications = () => {
    updateNotifMutation.mutate({
      emailNotifications: emailNewInvestment,
      pushNotifications: emailStatusChange,
      investmentAlerts: emailInvestorQuestion,
      campaignUpdates: emailCampaignUpdate,
      marketingEmails: emailWeeklyReport,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your company profile, account, and notification preferences.
        </p>
      </div>

      <Tabs defaultValue="company">
        <TabsList>
          <TabsTrigger value="company" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            <span className="hidden sm:inline">Company Profile</span>
            <span className="sm:hidden">Company</span>
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Account</span>
            <span className="sm:hidden">Account</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
            <span className="sm:hidden">Alerts</span>
          </TabsTrigger>
        </TabsList>

        {/* Company Profile Tab */}
        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>
                This information will be displayed on your public campaign pages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your company name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g. PVT-ABC123"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyDescription">Company Description</Label>
                <Textarea
                  id="companyDescription"
                  value={companyDescription}
                  onChange={(e) => setCompanyDescription(e.target.value)}
                  placeholder="Describe what your company does..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TECHNOLOGY">Technology</SelectItem>
                    <SelectItem value="AGRICULTURE">Agriculture</SelectItem>
                    <SelectItem value="HEALTHCARE">Healthcare</SelectItem>
                    <SelectItem value="FINANCE">Finance</SelectItem>
                    <SelectItem value="ENERGY">Energy</SelectItem>
                    <SelectItem value="REAL_ESTATE">Real Estate</SelectItem>
                    <SelectItem value="EDUCATION">Education</SelectItem>
                    <SelectItem value="MANUFACTURING">Manufacturing</SelectItem>
                    <SelectItem value="RETAIL">Retail</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <h3 className="text-sm font-medium">Contact Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyWebsite">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </div>
                  </Label>
                  <Input
                    id="companyWebsite"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://www.example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyEmail">
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5" /> Email
                    </div>
                  </Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    placeholder="contact@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyPhone">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5" /> Phone
                    </div>
                  </Label>
                  <Input
                    id="companyPhone"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                    placeholder="+254 700 000 000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyCountry">Country</Label>
                  <Select value={companyCountry} onValueChange={setCompanyCountry}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kenya">Kenya</SelectItem>
                      <SelectItem value="Uganda">Uganda</SelectItem>
                      <SelectItem value="Tanzania">Tanzania</SelectItem>
                      <SelectItem value="Rwanda">Rwanda</SelectItem>
                      <SelectItem value="Ethiopia">Ethiopia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyAddress">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" /> Address
                    </div>
                  </Label>
                  <Input
                    id="companyAddress"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    placeholder="Street address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyCity">City</Label>
                  <Input
                    id="companyCity"
                    value={companyCity}
                    onChange={(e) => setCompanyCity(e.target.value)}
                    placeholder="e.g. Nairobi"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveCompany} className="bg-[#2E7D32] hover:bg-[#1B5E20]">
                  <Save className="mr-2 h-4 w-4" />
                  Save Company Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Tab */}
        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>
                Update your personal account details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <Separator />
              <h3 className="text-sm font-medium">Change Password</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" placeholder="Enter current password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
                </div>
                <div />
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" placeholder="Enter new password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="Confirm new password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                </div>
              </div>
              {pwError && <p className="text-sm text-red-600">{pwError}</p>}
              {changePasswordMutation.isSuccess && (
                <p className="text-sm text-green-600 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Password changed.</p>
              )}
              {updateProfileMutation.isSuccess && (
                <p className="text-sm text-green-600 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Account updated.</p>
              )}
              <div className="flex justify-end gap-2">
                <Button onClick={handleSaveAccount} className="bg-[#2E7D32] hover:bg-[#1B5E20]" disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Account
                </Button>
                <Button onClick={handleChangePassword} variant="outline" disabled={changePasswordMutation.isPending || !currentPw || !newPw}>
                  {changePasswordMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Change Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>
                Choose which email notifications you would like to receive.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">New Investment</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when a new investment is made in your campaign.
                  </p>
                </div>
                <Switch checked={emailNewInvestment} onCheckedChange={setEmailNewInvestment} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Campaign Status Updates</p>
                  <p className="text-xs text-muted-foreground">
                    Receive updates when your campaign status changes.
                  </p>
                </div>
                <Switch checked={emailStatusChange} onCheckedChange={setEmailStatusChange} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Campaign Update Engagement</p>
                  <p className="text-xs text-muted-foreground">
                    Know when investors engage with your posted updates.
                  </p>
                </div>
                <Switch checked={emailCampaignUpdate} onCheckedChange={setEmailCampaignUpdate} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Investor Questions</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when an investor asks a question about your campaign.
                  </p>
                </div>
                <Switch checked={emailInvestorQuestion} onCheckedChange={setEmailInvestorQuestion} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Weekly Performance Report</p>
                  <p className="text-xs text-muted-foreground">
                    Receive a weekly summary of your campaign performance.
                  </p>
                </div>
                <Switch checked={emailWeeklyReport} onCheckedChange={setEmailWeeklyReport} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SMS Notifications</CardTitle>
              <CardDescription>
                Choose which SMS notifications you would like to receive.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">New Investment Alert</p>
                  <p className="text-xs text-muted-foreground">
                    Receive an SMS for each new investment.
                  </p>
                </div>
                <Switch checked={smsNewInvestment} onCheckedChange={setSmsNewInvestment} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Campaign Milestones</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when your campaign reaches funding milestones (25%, 50%, 75%, 100%).
                  </p>
                </div>
                <Switch checked={smsCampaignMilestone} onCheckedChange={setSmsCampaignMilestone} />
              </div>
            </CardContent>
          </Card>

          {updateNotifMutation.isSuccess && (
            <p className="text-sm text-green-600 flex items-center gap-1 ml-4"><CheckCircle2 className="h-4 w-4" /> Preferences saved.</p>
          )}
          <div className="flex justify-end">
            <Button onClick={handleSaveNotifications} className="bg-[#2E7D32] hover:bg-[#1B5E20]" disabled={updateNotifMutation.isPending}>
              {updateNotifMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Notification Preferences
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
