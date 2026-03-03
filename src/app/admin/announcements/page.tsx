"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Megaphone,
  Plus,
  Globe,
  GlobeLock,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  useAdminAnnouncements,
  useCreateAnnouncement,
  usePublishAnnouncement,
  useUnpublishAnnouncement,
  useDeleteAnnouncement,
} from "@/lib/hooks/useAnnouncements";
import { formatDate } from "@/lib/utils";

export default function AnnouncementsPage() {
  const { data: announcements, isLoading } = useAdminAnnouncements();
  const createMutation = useCreateAnnouncement();
  const publishMutation = usePublishAnnouncement();
  const unpublishMutation = useUnpublishAnnouncement();
  const deleteMutation = useDeleteAnnouncement();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleCreate = () => {
    if (!title.trim() || !content.trim()) return;
    createMutation.mutate(
      { title: title.trim(), content: content.trim() },
      {
        onSuccess: () => {
          setTitle("");
          setContent("");
          setShowForm(false);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-keza-navy-800" />
          <h2 className="text-lg font-semibold text-keza-navy-800">
            Announcements
          </h2>
          <Badge variant="secondary">{announcements?.length ?? 0}</Badge>
        </div>
        <Button
          className="bg-keza-navy-800 hover:bg-keza-navy-700 text-white"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Announcement
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="bg-white shadow-sm border-0">
          <CardHeader>
            <CardTitle className="text-base">Create Announcement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ann-title">Title *</Label>
              <Input
                id="ann-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ann-content">Content *</Label>
              <Textarea
                id="ann-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Announcement content..."
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleCreate}
                disabled={
                  createMutation.isPending ||
                  !title.trim() ||
                  !content.trim()
                }
              >
                {createMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Create
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setTitle("");
                  setContent("");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Announcements List */}
      {(!announcements || announcements.length === 0) ? (
        <Card className="bg-white shadow-sm border-0">
          <CardContent className="flex flex-col items-center justify-center py-16 text-gray-500">
            <Megaphone className="h-12 w-12 mb-3 text-gray-300" />
            <p className="text-sm">No announcements yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <Card key={ann.id} className="bg-white shadow-sm border-0">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-keza-navy-800 truncate">
                        {ann.title}
                      </h3>
                      <Badge
                        variant={ann.published ? "success" : "secondary"}
                      >
                        {ann.published ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {ann.content}
                    </p>
                    <div className="mt-2 text-xs text-gray-400">
                      Created {formatDate(ann.createdAt)}
                      {ann.publishedAt &&
                        ` \u00b7 Published ${formatDate(ann.publishedAt)}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {ann.published ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Unpublish"
                        className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                        onClick={() => unpublishMutation.mutate(ann.id)}
                        disabled={unpublishMutation.isPending}
                      >
                        <GlobeLock className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Publish"
                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={() => publishMutation.mutate(ann.id)}
                        disabled={publishMutation.isPending}
                      >
                        <Globe className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Delete"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => deleteMutation.mutate(ann.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
