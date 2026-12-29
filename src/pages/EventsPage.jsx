import React, { useState, useEffect } from "react";
import { Calendar as CalendarIcon, Plus, MapPin, Clock, Users, Check } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [location, setLocation] = useState("Online Zoom / NEXUS Call");

  const fetchEvents = async () => {
    try {
      const res = await axiosInstance.get("/events");
      setEvents(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!title || !startDate) return;

    try {
      await axiosInstance.post("/events", {
        title,
        description,
        startDate,
        location,
      });
      toast.success("Event created!");
      setTitle("");
      setDescription("");
      setIsModalOpen(false);
      fetchEvents();
    } catch {
      toast.error("Failed to create event");
    }
  };

  const handleRSVP = async (eventId, status) => {
    try {
      await axiosInstance.post(`/events/${eventId}/rsvp`, { status });
      toast.success(`RSVP updated to ${status}!`);
      fetchEvents();
    } catch {
      toast.error("Could not update RSVP");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CalendarIcon className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Events & Community Meetings</h1>
              <p className="text-xs text-slate-400">
                Schedule tech talk streams, team standups, and social meetups.
              </p>
            </div>
          </div>

          <Button variant="primary" size="md" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Host Event
          </Button>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div key={ev._id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg hover:border-slate-700 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{ev.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <Clock className="size-3.5 text-indigo-400" />
                    <span>{new Date(ev.startDate).toLocaleString()}</span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold text-xs">
                  {ev.category || "General"}
                </span>
              </div>

              {ev.description && (
                <p className="text-xs text-slate-300 leading-relaxed">{ev.description}</p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <MapPin className="size-3.5 text-purple-400" />
                  <span>{ev.location}</span>
                </div>

                <div className="flex gap-2">
                  <Button variant="primary" size="xs" onClick={() => handleRSVP(ev._id, "going")}>
                    <Check className="size-3" /> RSVP Going ({ev.rsvps?.length || 0})
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {events.length === 0 && (
            <div className="col-span-full py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
              <CalendarIcon className="size-10 text-slate-600 mx-auto mb-3" />
              <div>No upcoming events scheduled.</div>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New Event">
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Event Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekly AI Dev Sync"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date & Time</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Location / Video Link</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location or link..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none resize-none"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Schedule Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EventsPage;

