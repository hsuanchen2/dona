"use client";
import { useEffect, useState } from "react";

export default function List({ getItems }: any) {
  const [items, setItmes] = useState([]);
  useEffect(() => {
    setItmes(getItems());
    console.log("更新 items");
  }, [getItems]);
  return (
    <div>
      {getItems().map((item: any) => (
        <div key={item}>{item}</div>
      ))}
    </div>
  );
}
