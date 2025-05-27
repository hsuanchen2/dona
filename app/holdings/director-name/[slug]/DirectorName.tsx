"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSharedHoldingStatusByDirectorName } from "@/services/holders";
export default function DirectorName() {
  const params = useParams();
  const [directorName, setDirectorName] = useState<string>("");
  useEffect(() => {
    if (!params.slug) return;
    const decodedName = decodeURIComponent(params.slug as string);
    setDirectorName(decodedName);
    // getSharedHoldingStatusByDirectorName(params.slug as string);
  }, [params.slug]);
  return (
    <>
      <div>{directorName}</div>
    </>
  );
}
