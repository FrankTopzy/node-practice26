import { useEffect, useState } from "react"

  

const useDebounce = (value: string, delay: number) => {
  const [debounceValue, setDebounceValue] = useState<string>(value);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebounceValue(value)
    }, delay)

    return () => clearTimeout(timeout);

  }, [value, delay]);



  return debounceValue;
}

export default useDebounce;