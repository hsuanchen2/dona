"use client";
import ShareHolders from "@/app/share-holding/page";
import List from "@/components/List";
import { useState, useCallback } from "react";

export default function Home() {
  const [number, setNumber] = useState<number>(1);
  const [dark, setDark] = useState<boolean>(false);
  // const getItems = () => {
  //   return [number, number + 1, number + 2];
  // };

  const getItems = useCallback(() => {
    return [number, number + 1, number + 2];
  }, [number]);

  const theme = {
    backgroundColor: dark ? "#333" : "#FFF",
    color: dark ? "#FFF" : "#333",
  };
  return (
    <>
      <div style={theme}>
        <input
          type="number"
          value={number}
          onChange={(e) => setNumber(parseInt(e.target.value))}
        />
        <button onClick={() => setDark((prevDark) => !prevDark)}>
          切換模式
        </button>
        <List getItems={getItems}></List>
      </div>
    </>
  );
}
