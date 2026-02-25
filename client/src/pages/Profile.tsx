import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import {
  useGetMeQuery,
  useUpdateMeMutation,
  useUploadProfileImageMutation,
} from "../api/authApi";
import { setUser } from "../features/auth/authSlice";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Profile update failed";
};

export default function Profile() {
  const dispatch = useDispatch();
  const { data, isLoading, isError } = useGetMeQuery();
  const [updateMe, { isLoading: isUpdating, error }] = useUpdateMeMutation();
  const [uploadProfileImage, { isLoading: isUploading, error: uploadError }] =
    useUploadProfileImageMutation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const previewUrl = useMemo(() => {
    if (!selectedFile) {
      return null;
    }
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    if (!data) {
      return;
    }

    setName(data.name || "");
    setPhone(data.details?.phone || "");
    setAddressLine1(data.details?.addressLine1 || "");
    setAddressLine2(data.details?.addressLine2 || "");
    setCity(data.details?.city || "");
    setStateName(data.details?.state || "");
    setCountry(data.details?.country || "");
    setPostalCode(data.details?.postalCode || "");
  }, [data]);

  const fillFromLocation = async () => {
    if (!navigator.geolocation) {
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
          );
          const result = await response.json();
          const addr = result.address || {};

          setAddressLine1(
            [addr.house_number, addr.road].filter(Boolean).join(" ") ||
              result.display_name ||
              "",
          );
          setAddressLine2(addr.suburb || addr.neighbourhood || "");
          setCity(addr.city || addr.town || addr.village || "");
          setStateName(addr.state || "");
          setCountry(addr.country || "");
          setPostalCode(addr.postcode || "");
        } finally {
          setLocationLoading(false);
        }
      },
      () => setLocationLoading(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const updated = await updateMe({
        name: name || data?.name,
        phone: phone || data?.details?.phone || undefined,
        addressLine1: addressLine1 || data?.details?.addressLine1 || undefined,
        addressLine2: addressLine2 || data?.details?.addressLine2 || undefined,
        city: city || data?.details?.city || undefined,
        state: stateName || data?.details?.state || undefined,
        country: country || data?.details?.country || undefined,
        postalCode: postalCode || data?.details?.postalCode || undefined,
      }).unwrap();

      dispatch(setUser(updated));
      setName(updated.name);
      setPhone(updated.details?.phone || "");
      setAddressLine1(updated.details?.addressLine1 || "");
      setAddressLine2(updated.details?.addressLine2 || "");
      setCity(updated.details?.city || "");
      setStateName(updated.details?.state || "");
      setCountry(updated.details?.country || "");
      setPostalCode(updated.details?.postalCode || "");
    } catch {
      // handled via error state
    }
  };

  const onUploadImage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile) {
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const updated = await uploadProfileImage(formData).unwrap();
      dispatch(setUser(updated));
      setSelectedFile(null);
    } catch {
      // handled via error state
    }
  };

  if (isLoading) {
    return <p>Loading profile...</p>;
  }

  if (isError || !data) {
    return <p>Unable to load profile.</p>;
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="w-full rounded-xl border border-slate-200 p-4 md:w-1/3">
          <img
            src={previewUrl || data.profileImageUrl || "https://placehold.co/240x240?text=User"}
            className="mb-3 h-44 w-full rounded-lg object-cover"
            alt={data.name}
          />
          <p className="font-semibold text-slate-900">{data.name}</p>
          <p className="text-sm text-slate-500">{data.email}</p>

          <form onSubmit={onUploadImage} className="mt-4 space-y-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:text-white"
            />
            {uploadError && (
              <p className="text-sm text-red-600">{getErrorMessage(uploadError)}</p>
            )}
            <button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="w-full rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
            >
              {isUploading ? "Uploading..." : "Upload Photo"}
            </button>
          </form>
        </div>

        <div className="flex-1 rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Basic Details</h2>
            <button
              type="button"
              onClick={fillFromLocation}
              disabled={locationLoading}
              className="rounded-md border border-slate-300 px-3 py-1 text-sm"
            >
              {locationLoading ? "Locating..." : "Use Current Location"}
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Address line 1"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
            />
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Address line 2"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                className="w-full rounded-md border border-slate-300 p-2"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <input
                className="w-full rounded-md border border-slate-300 p-2"
                placeholder="State"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
              />
              <input
                className="w-full rounded-md border border-slate-300 p-2"
                placeholder="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
              <input
                className="w-full rounded-md border border-slate-300 p-2"
                placeholder="Postal code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-red-600">{getErrorMessage(error)}</p>}

            <button
              type="submit"
              disabled={isUpdating}
              className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
            >
              {isUpdating ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
