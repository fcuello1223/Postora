import { Fragment, useEffect, useState, type SubmitEvent } from "react";

import { PLATFORMS } from "../assets/assets";
import {
  ArrowRight,
  Calendar,
  CalendarDays,
  Clock,
  Send,
  X,
} from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const Scheduler = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get("/api/posts");
      setPosts(data);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    fetchPosts();
    const interval = setInterval(() => {
      fetchPosts();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const scheduledPosts = posts.filter((post) => post.status === "scheduled");
  const publishedPosts = posts.filter((post) => post.status === "published");

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id)
        ? prev.filter((platformId) => platformId !== id)
        : [...prev, id],
    );
  };

  const handleSchedule = async (event: SubmitEvent) => {
    event.preventDefault();

    if (selectedPlatforms.length === 0) {
      toast.error("Select at least ONE platform!");
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      toast.error('Please select date and time!');
      return;
    }

    if (selectedPlatforms.includes("instagram") && !mediaFile) {
      toast.error("Instagram required an image or video!");
      return;
    }

    const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

    const formData = new FormData();

    formData.append("content", content);
    formData.append("scheduledFor", scheduledFor);
    formData.append("status", "scheduled");
    formData.append("platforms", JSON.stringify(selectedPlatforms));

    if (mediaFile) {
      formData.append("media", mediaFile);
    }

    setIsLoading(true);

    try {
      await api.post("/api/posts", formData, { headers: { "Content-Type": "multipart/form-data" } });

      toast.success("Post scheduled!");

      setContent("");
      setScheduledDate("");
      setScheduledTime("");
      setSelectedPlatforms([]);
      setMediaFile(null);

      fetchPosts();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Compose Panel */}
      <div className="w-full lg:w-115 shrink-0">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-lg text-slate-700">Compose Post</h2>
          </div>
          <form className="space-y-5" onSubmit={handleSchedule}>
            {/* Platforms */}
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-2">
                Platforms
              </label>
              <div className="flex flex-wrap gap-3">
                {PLATFORMS.map((platform) => {
                  const isActive = selectedPlatforms.includes(platform.id);
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => togglePlatform(platform.id)}
                      className={`flex items-center gap-1.5 p-3 rounded-md border transition-all duration-150 ${isActive ? "" : ""}`}
                    >
                      <platform.icon className="size-4.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-2">
                Content
              </label>
              <textarea
                required
                rows={5}
                placeholder="What do you want to share today?"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm placeholder-slate-400 outline-none resize-none"
              />
              <div
                className={`text-right text-xs mt-1 font-medium ${content.length > 290 ? "text-red-500" : "text-slate-400"}`}
              >
                {content.length}/300
              </div>
            </div>

            {/* Media Upload */}
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-2">
                Media (Optional)
              </label>
              {mediaFile ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  {mediaFile.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(mediaFile)}
                      alt="preview"
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <video
                      src={URL.createObjectURL(mediaFile)}
                      className="w-full h-40 object-cover"
                      controls
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setMediaFile(null)}
                    className="absolute top-2 right-2 size-7 bg-slate-900/60 hover:bg-slate-900/80 text-white rounded-full flex items-center justify-center transition-colors"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 p-5 py-10 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-red-300 hover:bg-red-50/30 transition-all group`">
                  <span className="text-sm text-slate-500 group-hover:text-red-600 transition-colors">
                    Click to upload image or video
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(event) =>
                      event.target.files?.[0] &&
                      setMediaFile(event.target.files[0])
                    }
                  />
                </label>
              )}
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 uppercase mb-2">
                  Date
                </label>
                <div className="relative">
                  <Calendar className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(event) => setScheduledDate(event.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 uppercase mb-2">
                  Time
                </label>
                <div className="relative">
                  <Clock className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="time"
                    required
                    value={scheduledTime}
                    onChange={(event) => setScheduledTime(event.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-red-500 hover:bg-red-600 transition-all text-white rounded-lg"
            >
              {isLoading ? (
                <Fragment>
                  <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                  Scheduling...
                </Fragment>
              ) : (
                <Fragment>
                  Schedule Post
                  <ArrowRight className="size-4" />
                </Fragment>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Queue Panels */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        {/* Upcoming Posts */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
            <CalendarDays className="size-4 text-zinc-500" />
            <h3 className="text-slate-900 text-sm">Upcoming Posts</h3>
            <span className="ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
              {scheduledPosts.length}
            </span>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
            {scheduledPosts.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No posts scheduled yet!
              </div>
            ) : (
              scheduledPosts.map((post) => {
                return (
                  <div
                    key={post._id}
                    className="px-5 py-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        {post.platforms.map((pl: string) => {
                          const platform = PLATFORMS.find((p) => p.id === pl);
                          return platform ? (
                            <platform.icon
                              key={pl}
                              className="size-3.5 text-slate-400"
                            />
                          ) : null;
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        {post.mediaType && (
                          <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize">
                            {post.mediaType}
                          </span>
                        )}
                        <span className="text-xs text-slate-400">
                          {new Date(post.scheduledFor).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2 max-w-md">
                      {post.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Published Posts */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
            <Send className="size-4 text-zinc-500" />
            <h3 className="text-slate-900 text-sm">Published Posts</h3>
            <span className="ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
              {publishedPosts.length}
            </span>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
            {publishedPosts.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No published posts yet!
              </div>
            ) : (
              publishedPosts.map((post) => {
                return (
                  <div
                    key={post._id}
                    className="px-5 py-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        {post.platforms.map((pl: string) => {
                          const platform = PLATFORMS.find((p) => p.id === pl);
                          return platform ? (
                            <platform.icon
                              key={pl}
                              className="size-3.5 text-slate-400"
                            />
                          ) : null;
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        {post.mediaType && (
                          <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize">
                            {post.mediaType}
                          </span>
                        )}
                        <span className="text-xs text-slate-400">
                          {new Date(post.updatedAt).toLocaleString()}
                        </span>
                        <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                          Published
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2 max-w-4/5">
                      {post.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scheduler;
