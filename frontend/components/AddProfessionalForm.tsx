import { useState, useEffect } from "react";
import backend from "~backend/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ArrowLeft, Stethoscope, Upload, ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";



interface Props {
  onAdded: () => void;
  onCancel: () => void;
}

interface FormData {
  name: string;
  title: string;
  specialty: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  yearsOfExperience: string;
  languages: string;
  availability: string;
  tags: string;
}

const EMPTY_FORM: FormData = {
  name: "",
  title: "",
  specialty: "",
  bio: "",
  location: "",
  email: "",
  phone: "",
  yearsOfExperience: "",
  languages: "",
  availability: "available",
  tags: "",
};

const FALLBACK_SPECIALTIES = [
  "Preventive Medicine", "Cardiology", "Neurology", "Orthopedics",
  "Dermatology", "Psychiatry", "Endocrinology", "Gastroenterology",
  "Oncology", "Pediatrics", "Obstetrics & Gynecology", "General Medicine",
  "Radiology", "Anesthesiology", "Other",
];

export default function AddProfessionalForm({ onAdded, onCancel }: Props) {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [specialties, setSpecialties] = useState<string[]>(FALLBACK_SPECIALTIES);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    backend.healthcare.getSpecialties()
      .then((resp) => {
        const merged = Array.from(new Set([...resp.specialties, ...FALLBACK_SPECIALTIES])).sort();
        setSpecialties(merged);
      })
      .catch(console.error);
  }, []);

  const set = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImageFileUpload = async (file: File, tempId: string) => {
    setUploadingImage(true);
    try {
      const { uploadUrl, publicUrl } = await backend.healthcare.getProfileImageUploadUrl({
        id: tempId,
        contentType: file.type,
      });
      await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      setProfileImageUrl(publicUrl);
      toast({ title: "Image uploaded!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to upload image.", variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.title || !form.specialty || !form.email) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await backend.healthcare.createProfessional({
        name: form.name.trim(),
        title: form.title.trim(),
        specialty: form.specialty,
        bio: form.bio.trim(),
        location: form.location.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        yearsOfExperience: parseInt(form.yearsOfExperience) || 0,
        languages: form.languages.split(",").map((l) => l.trim()).filter(Boolean),
        availability: form.availability,
        profileImageUrl: profileImageUrl || undefined,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      toast({ title: "Success!", description: "Professional added to the directory." });
      onAdded();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to add professional. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="text-gray-400 hover:text-white gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/10 rounded-xl">
              <Stethoscope className="w-5 h-5 text-teal-400" />
            </div>
            <CardTitle className="text-white text-xl">Add Healthcare Professional</CardTitle>
          </div>
          <p className="text-gray-400 text-sm mt-1">
            Fill in the details to register a new professional in the directory.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <FormField label="Profile Image">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0">
                  {profileImageUrl ? (
                    <img src={profileImageUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-7 h-7 text-gray-600" />
                  )}
                </div>
                <div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const tempId = `new-${Date.now()}`;
                          handleImageFileUpload(file, tempId);
                        }
                      }}
                      disabled={uploadingImage}
                    />
                    <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm text-gray-300 transition-colors cursor-pointer">
                      {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      {uploadingImage ? "Uploading..." : "Upload Photo"}
                    </div>
                  </label>
                  <p className="text-xs text-gray-500 mt-1">JPG, PNG, or WebP</p>
                </div>
              </div>
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Name *">
                <Input
                  placeholder="Dr. Jane Smith"
                  value={form.name}
                  onChange={set("name")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                  required
                />
              </FormField>
              <FormField label="Title / Role *">
                <Input
                  placeholder="Senior Cardiologist"
                  value={form.title}
                  onChange={set("title")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                  required
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Specialty *">
                <Select
                  value={form.specialty}
                  onValueChange={(v) => setForm((f) => ({ ...f, specialty: v }))}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {specialties.map((s) => (
                      <SelectItem key={s} value={s} className="text-gray-200 focus:bg-teal-500/20 focus:text-teal-300">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Availability">
                <Select
                  value={form.availability}
                  onValueChange={(v) => setForm((f) => ({ ...f, availability: v }))}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="available" className="text-gray-200 focus:bg-teal-500/20 focus:text-teal-300">
                      Available
                    </SelectItem>
                    <SelectItem value="busy" className="text-gray-200 focus:bg-teal-500/20 focus:text-teal-300">
                      Busy
                    </SelectItem>
                    <SelectItem value="unavailable" className="text-gray-200 focus:bg-teal-500/20 focus:text-teal-300">
                      Unavailable
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField label="Bio">
              <Textarea
                placeholder="Brief description of experience and expertise..."
                value={form.bio}
                onChange={set("bio")}
                rows={3}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500 resize-none"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Email *">
                <Input
                  type="email"
                  placeholder="doctor@hospital.com"
                  value={form.email}
                  onChange={set("email")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                  required
                />
              </FormField>
              <FormField label="Phone">
                <Input
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={set("phone")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Location">
                <Input
                  placeholder="Mumbai, India"
                  value={form.location}
                  onChange={set("location")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                />
              </FormField>
              <FormField label="Years of Experience">
                <Input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={form.yearsOfExperience}
                  onChange={set("yearsOfExperience")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Languages (comma-separated)">
                <Input
                  placeholder="English, Hindi, Tamil"
                  value={form.languages}
                  onChange={set("languages")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                />
              </FormField>
              <FormField label="Tags (comma-separated)">
                <Input
                  placeholder="Cardiology, Heart Health"
                  value={form.tags}
                  onChange={set("tags")}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
                />
              </FormField>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                className="text-gray-400 hover:text-white"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-white gap-2"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Adding...
                  </span>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Professional
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-gray-300">{label}</label>
      {children}
    </div>
  );
}
