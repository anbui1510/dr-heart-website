import { cn } from "@/lib/utils";

export function MedicalDisclaimer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] bg-gray-50 p-4 text-xs leading-relaxed text-[var(--color-text-muted)]",
        className
      )}
    >
      <strong className="text-[var(--color-text)]">Tuyên bố miễn trách nhiệm:</strong>{" "}
      Thông tin trên website mang tính chất tham khảo và giáo dục sức khỏe, không
      thay thế việc thăm khám, chẩn đoán và điều trị trực tiếp bởi bác sĩ chuyên
      khoa. Nếu con bạn có dấu hiệu bất thường, vui lòng liên hệ cơ sở y tế ngay.
    </div>
  );
}
