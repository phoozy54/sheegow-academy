"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type {
  AdminCourseOverview as Overview,
  AdminCourseRow,
  AdminLiveClass,
  CourseStudentRow,
  CourseWorkItem,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Hammer,
  LayoutDashboard,
  LibraryBig,
  Loader2,
  Pencil,
  Play,
  Radio,
  RefreshCw,
  Search,
  Users,
  Video,
} from "lucide-react";
import {
  cn,
  formatDate,
  formatDateTime,
  formatPrice,
  isLiveNow,
  levelBadgeClass,
  timeAgo,
} from "@/lib/ui";
import { toast } from "sonner";
import { useT } from "@/lib/i18n";

type LiveFilter = "all" | "live" | "scheduled" | "ended";

const SUMMARY_CARDS: {
  key: keyof Overview["summary"];
  label: string;
  icon: typeof BookOpen;
}[] = [
  { key: "totalCourses", label: "admin.courseOverview.courses", icon: BookOpen },
  { key: "activeCourses", label: "admin.courseOverview.activeCourses", icon: CheckCircle2 },
  { key: "totalStudents", label: "admin.courseOverview.enrolledStudents", icon: GraduationCap },
  { key: "activeEnrollments", label: "admin.courseOverview.activeEnrollments", icon: Users },
  { key: "completedEnrollments", label: "admin.courseOverview.completed", icon: Award },
  { key: "certificatesIssued", label: "admin.courseOverview.certificatesIssued", icon: Award },
  { key: "liveNow", label: "admin.courseOverview.liveNow", icon: Radio },
  { key: "scheduled", label: "admin.courseOverview.scheduledClasses", icon: Calendar },
];

/**
 * The admin/super-admin Courses view. Unlike the public catalog this shows
 * every course, the actual work inside it, the students enrolled with their
 * real progress, and ALL live classes (including ended ones).
 */
export function AdminCourseOverview() {
  const router = useRouter();
  const t = useT();
  const [exportingCourseId, setExportingCourseId] = useState<string | null>(
    null
  );

  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [liveFilter, setLiveFilter] = useState<LiveFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedWork, setExpandedWork] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.adminCourseOverview());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load course overview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const courses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data?.courses ?? [];
    if (!q) return list;
    return list.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.teacherName?.toLowerCase().includes(q) ||
        c.students.some((s) =>
          `${s.fullName} ${s.username ?? ""} ${s.email}`.toLowerCase().includes(q)
        )
    );
  }, [data?.courses, search]);

  const liveClasses = useMemo(() => {
    const list = data?.liveClasses ?? [];
    if (liveFilter === "all") return list;
    return list.filter((l) => l.status === liveFilter);
  }, [data?.liveClasses, liveFilter]);

  const handleExport = useCallback(
    async (courseId: string) => {
      setExportingCourseId(courseId);
      try {
        const blob = await api.exportCourseProgressCsv(courseId);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "course-progress.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // Revoke on the next tick so Safari has time to start the download.
        setTimeout(() => URL.revokeObjectURL(url), 0);
        toast.success(t("gradebook.exportSuccess"));
      } catch (e) {
        const msg =
          e instanceof ApiError ? e.message : t("gradebook.exportFailed");
        toast.error(msg);
      } finally {
        setExportingCourseId(null);
      }
    },
    [t]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {SUMMARY_CARDS.map((s) => (
            <Skeleton key={s.key} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold text-destructive">
          {error ?? t("admin.courseOverview.loadFailed")}
        </p>
        <Button onClick={load} variant="outline" className="mt-4 gap-1.5">
          <RefreshCw className="h-4 w-4" /> {t("admin.courseOverview.tryAgain")}
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {t("admin.courseOverview.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.courseOverview.subtitle")}
          </p>
        </div>
        <Button
          onClick={load}
          variant="outline"
          size="sm"
          disabled={loading}
          className="self-start gap-1.5"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          {t("admin.courseOverview.refresh")}
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {SUMMARY_CARDS.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.key} className="relative overflow-hidden p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xl font-extrabold leading-none text-foreground sm:text-2xl">
                    {data.summary[s.key].toLocaleString()}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-muted-foreground">
                    {t(s.label)}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Live classes — full list, all statuses */}
      <Card className="p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-red-500" />
              <h3 className="text-base font-bold text-foreground sm:text-lg">
                {t("admin.courseOverview.liveClasses")}
              </h3>
              <Badge variant="outline" className="border-indigo-200 bg-indigo-50 text-indigo-700">
                {data.summary.liveClasses} {t("admin.courseOverview.total")}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("admin.courseOverview.liveSubtitle")}
            </p>
          </div>
          <Button
            onClick={() => router.push("/dashboard?section=live")}
            variant="outline"
            size="sm"
            className="self-start gap-1.5"
          >
            <LayoutDashboard className="h-4 w-4" /> {t("admin.courseOverview.manageClasses")}
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", "live", "scheduled", "ended"] as LiveFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setLiveFilter(f)}
              aria-pressed={liveFilter === f}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-colors",
                liveFilter === f
                  ? "border-transparent bg-indigo-600 text-white"
                  : "border-border bg-background text-muted-foreground hover:border-indigo-300 hover:text-indigo-600"
              )}
            >
              {f === "all" ? t("admin.courseOverview.all") : f === "live" ? t("live.live") : f === "scheduled" ? t("live.scheduled") : t("live.ended")}
              {f === "live" && data.summary.liveNow > 0 && ` (${data.summary.liveNow})`}
            </button>
          ))}
        </div>

        {liveClasses.length === 0 ? (
          <div className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
            {t("admin.courseOverview.noClasses")}
          </div>
        ) : (
          <div className="space-y-2">
            {liveClasses.map((lc) => (
              <LiveRow
                key={lc.id}
                liveClass={lc}
                onJoin={() => router.push(`/class/${lc.id}`)}
                onManage={() => router.push("/dashboard?section=live")}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Courses */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground sm:text-lg">
              {t("admin.courseOverview.coursesStudents")}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("admin.courseOverview.coursesStudentsDesc")}
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.searchCoursePlaceholder")}
              className="pl-9"
              aria-label={t("admin.searchCourseAria")}
            />
          </div>
        </div>

        {courses.length === 0 ? (
          <Card className="p-10 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-indigo-300" />
            <p className="font-semibold text-foreground">{t("common.noCoursesFound")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {search ? t("admin.courseOverview.tryDifferentSearch") : t("admin.courseOverview.createCourse")}
            </p>
            <Button
              onClick={() => router.push("/dashboard?section=courses")}
              variant="outline"
              className="mt-4 gap-1.5"
            >
              {t("admin.courseOverview.courseManagement")} <ChevronRight className="h-4 w-4" />
            </Button>
          </Card>
        ) : (
          courses.map((course) => (
            <CourseOverviewCard
              key={course.id}
              course={course}
              expanded={expanded === course.id}
              workExpanded={expandedWork === course.id}
              exporting={exportingCourseId === course.id}
              onToggle={() =>
                setExpanded((id) => (id === course.id ? null : course.id))
              }
              onToggleWork={() =>
                setExpandedWork((id) => (id === course.id ? null : course.id))
              }
              onContent={() => router.push("/dashboard?section=content-builder")}
              onEdit={() => router.push("/dashboard?section=courses")}
              onLive={() => router.push("/dashboard?section=live")}
              onView={() => router.push(`/course/${course.id}`)}
              onExport={() => handleExport(course.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* ─── Live class row ─────────────────────────────────────── */

function LiveRow({
  liveClass,
  onJoin,
  onManage,
}: {
  liveClass: AdminLiveClass;
  onJoin: () => void;
  onManage: () => void;
}) {
  const t = useT();
  const live = isLiveNow(liveClass.scheduledAt, liveClass.duration, liveClass.status);
  const ended = liveClass.status === "ended";
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            live
              ? "bg-red-50 text-red-600"
              : ended
                ? "bg-muted text-muted-foreground"
                : "bg-indigo-50 text-indigo-600"
          )}
        >
          {live ? (
            <Radio className="h-4 w-4" />
          ) : ended ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Calendar className="h-4 w-4" />
          )}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-foreground">
              {liveClass.title}
            </p>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                live
                  ? "bg-red-500 text-white"
                  : ended
                    ? "bg-muted text-muted-foreground"
                    : "bg-indigo-100 text-indigo-700"
              )}
            >
              {live
                ? t("live.live")
                : liveClass.status === "ended"
                  ? t("live.ended")
                  : t("live.scheduled")}
            </span>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {liveClass.course?.title ?? t("admin.dashboard.noCourse")}
            {liveClass.teacher ? ` · ${liveClass.teacher.fullName}` : ""}
          </p>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDateTime(liveClass.scheduledAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {liveClass.duration}{t("admin.dashboard.m")}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" />
              {liveClass.attendanceCount} {t("admin.courseOverview.recorded")} · {liveClass.attendeeCount} {t("admin.courseOverview.joined")}
            </span>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 gap-2 sm:pl-2">
        {!ended && (
          <Button
            size="sm"
            onClick={onJoin}
            className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
          >
            <Video className="h-3.5 w-3.5" /> {t("admin.courseOverview.teach")}
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={onManage} className="gap-1.5">
          <Pencil className="h-3.5 w-3.5" /> {t("admin.courseOverview.manage")}
        </Button>
      </div>
    </div>
  );
}

/* ─── Course card ────────────────────────────────────────── */

function CourseOverviewCard({
  course,
  expanded,
  workExpanded,
  exporting,
  onToggle,
  onToggleWork,
  onContent,
  onEdit,
  onLive,
  onView,
  onExport,
}: {
  course: AdminCourseRow;
  expanded: boolean;
  workExpanded: boolean;
  exporting: boolean;
  onToggle: () => void;
  onToggleWork: () => void;
  onContent: () => void;
  onEdit: () => void;
  onLive: () => void;
  onView: () => void;
  onExport: () => void;
}) {
  const t = useT();
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
        <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:h-20 sm:w-32">
          {course.image ? (
            <img
              loading="lazy"
              decoding="async"
              src={course.image}
              alt={course.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-100 to-indigo-200">
              <Play className="h-7 w-7 text-indigo-400" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold text-foreground">{course.title}</h4>
            <Badge variant="outline" className={cn("border", levelBadgeClass(course.level))}>
              {course.level}
            </Badge>
            <Badge
              variant="outline"
              className={
                course.isActive
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-muted bg-muted text-muted-foreground"
              }
            >
              {course.isActive ? t("admin.courseOverview.active") : t("admin.courseOverview.hidden")}
            </Badge>
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {course.description || t("admin.courseOverview.noDescription")}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{formatPrice(course.price)}</span>
            <span>{course.duration ?? 0} {t("admin.courseOverview.weeks")}</span>
            <span>{t("admin.courseOverview.teacher")} {course.teacherName ?? t("admin.courseOverview.unassigned")}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Button size="sm" variant="outline" onClick={onView} className="gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> {t("admin.courseOverview.view")}
          </Button>
          <Button size="sm" variant="outline" onClick={onContent} className="gap-1.5">
            <Hammer className="h-3.5 w-3.5" /> {t("admin.courseOverview.content")}
          </Button>
          <Button size="sm" variant="outline" onClick={onEdit} className="gap-1.5">
            <Pencil className="h-3.5 w-3.5" /> {t("admin.courseOverview.edit")}
          </Button>
          <Button size="sm" variant="outline" onClick={onLive} className="gap-1.5">
            <Video className="h-3.5 w-3.5" /> {t("admin.courseOverview.live")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onExport}
            disabled={exporting || course.enrolledCount === 0}
            className="gap-1.5"
            aria-label={t("gradebook.exportCsv")}
            title={t("gradebook.exportCsv")}
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{t("gradebook.exportCsv")}</span>
          </Button>
        </div>
      </div>

      {/* Work + enrollment metrics */}
      <div className="grid grid-cols-2 gap-px border-y bg-border/60 sm:grid-cols-4 xl:grid-cols-8">
        <Metric icon={LibraryBig} label={t("admin.courseOverview.modules")} value={course.work.modules} hint={`${course.work.publishedModules} ${t("admin.courseOverview.published")}`} />
        <Metric icon={Play} label={t("admin.courseOverview.lessons")} value={course.work.lessons} hint={`${course.work.publishedLessons} ${t("admin.courseOverview.published")}`} />
        <Metric icon={ClipboardList} label={t("admin.courseOverview.quizzes")} value={course.work.quizzes} />
        <Metric icon={FileText} label={t("admin.courseOverview.assignments")} value={course.work.assignments} />
        <Metric icon={BookOpen} label={t("admin.courseOverview.materials")} value={course.work.materials} />
        <Metric icon={Video} label={t("admin.courseOverview.liveClasses")} value={course.work.liveClasses} />
        <Metric icon={Users} label={t("admin.courseOverview.students")} value={course.enrolledCount} hint={`${course.activeCount} ${t("admin.courseOverview.activeCount")}`} />
        <Metric icon={Award} label={t("admin.courseOverview.certificates")} value={course.work.certificates} />
      </div>

      {/* Work plan + student list toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={onToggleWork}
            aria-expanded={workExpanded}
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-indigo-600"
          >
            <ClipboardList className="h-4 w-4 text-indigo-600" />
            {t("admin.courseOverview.workPlan")} ({course.workItems.length})
            {workExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
          <button
            onClick={onToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-indigo-600"
          >
            <GraduationCap className="h-4 w-4 text-indigo-600" />
            {t("admin.courseOverview.enrolledStudents")} ({course.enrolledCount})
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </div>
        <span className="text-xs text-muted-foreground">
          {course.completedCount} {t("admin.courseOverview.completed")}
        </span>
      </div>

      {workExpanded && (
        <div className="border-t">
          {course.workItems.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
              {t("admin.courseOverview.noWork")}
            </p>
          ) : (
            <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
              {course.workItems.map((item) => (
                <WorkItemRow key={`${item.kind}-${item.id}`} item={item} />
              ))}
            </div>
          )}
        </div>
      )}

      {expanded && (
        <div className="border-t">
          {course.students.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
              {t("admin.courseOverview.noStudents")}
            </p>
          ) : (
            <div className="-mx-3 overflow-x-auto sm:mx-0">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[180px] pl-4 sm:pl-5">{t("common.student")}</TableHead>
                    <TableHead className="min-w-[90px]">{t("dashboard.status")}</TableHead>
                    <TableHead className="min-w-[140px]">{t("common.progress")}</TableHead>
                    <TableHead className="min-w-[100px]">{t("common.lessons")}</TableHead>
                    <TableHead className="min-w-[100px]">{t("common.quizzes")}</TableHead>
                    <TableHead className="min-w-[110px]">{t("common.homework")}</TableHead>
                    <TableHead className="min-w-[120px]">{t("common.certificate")}</TableHead>
                    <TableHead className="min-w-[100px] pr-4">{t("common.lastActive")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {course.students.map((student) => (
                    <StudentRow key={student.enrollmentId} student={student} />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof BookOpen;
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="bg-card px-3 py-3 sm:px-4">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-indigo-500" /> {label}
      </p>
      <p className="mt-1 text-lg font-extrabold leading-none text-foreground">
        {value.toLocaleString()}
      </p>
      {hint && <p className="mt-1 truncate text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function WorkItemRow({ item }: { item: CourseWorkItem }) {
  const Icon =
    item.kind === "quiz"
      ? ClipboardList
      : item.kind === "assignment"
        ? FileText
        : Play;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-indigo-500" />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">
            {item.title}
          </p>
          <p className="truncate text-[10px] capitalize text-muted-foreground">
            {item.kind}
            {item.moduleTitle ? ` · ${item.moduleTitle}` : ""}
            {item.dueAt ? ` · due ${formatDate(item.dueAt)}` : ""}
          </p>
        </div>
      </div>
      <Badge
        variant="outline"
        className={cn(
          "shrink-0 text-[10px]",
          item.isPublished
            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
            : "border-muted bg-muted text-muted-foreground"
        )}
      >
        {item.isPublished ? "Published" : "Draft"}
      </Badge>
    </div>
  );
}

function StudentRow({ student }: { student: CourseStudentRow }) {
  const t = useT();
  const completed = student.status === "completed";
  return (
    <TableRow>
      <TableCell className="pl-4 sm:pl-5">
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={student.profilePicture || undefined} />
            <AvatarFallback className="bg-indigo-100 text-[9px] font-bold text-indigo-700">
              {student.fullName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {student.fullName}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              {student.username ? `@${student.username}` : student.email}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={cn(
            completed
              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
              : "border-indigo-200 bg-indigo-50 text-indigo-700"
          )}
        >
          {completed ? "Completed" : "Active"}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Progress value={Math.min(100, Math.max(0, student.progress))} className="h-1.5 w-16" />
          <span className="text-[11px] font-semibold text-foreground">{student.progress}%</span>
        </div>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {student.lessonsCompleted}/{student.lessonsTotal}
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {student.quizzesPassed}/{student.quizzesAttempted} {t("common.passed")}
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {student.gradedSubmissions}/{student.submissions} {t("common.graded")}
      </TableCell>
      <TableCell className="text-xs">
        {student.certificateIssuedAt ? (
          <span className="inline-flex items-center gap-1 font-medium text-indigo-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {formatDate(student.certificateIssuedAt)}
          </span>
        ) : (
          <span className="text-muted-foreground">{t("common.notIssued")}</span>
        )}
      </TableCell>
      <TableCell className="pr-4 text-[11px] text-muted-foreground">
        {student.lastActivityAt ? (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {timeAgo(student.lastActivityAt)}
            </span>
            <span>Enrolled {formatDate(student.enrolledAt)}</span>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1">
            <Loader2 className="h-3 w-3" /> {t("admin.courseOverview.noActivity")}
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}
