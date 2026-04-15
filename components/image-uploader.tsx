"use client";

type ImageUploaderProps = {
  imageUrl: string | null;
  onImageChange: (file: File, url: string) => void;
};

export default function ImageUploader({
  imageUrl,
  onImageChange,
}: ImageUploaderProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-neutral-800">
        上传图片
      </h2>

      <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-6 py-14 text-center transition hover:border-neutral-400 hover:bg-neutral-100">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            const objectUrl = URL.createObjectURL(file);
            onImageChange(file, objectUrl);
          }}
        />
        <div className="text-sm text-neutral-500">
          {imageUrl ? "点击重新选择图片" : "点击选择图片"}
        </div>
      </label>
    </section>
  );
}