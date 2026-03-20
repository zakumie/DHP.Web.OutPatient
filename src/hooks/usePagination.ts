import { useService } from "contexts/ServicesContext"
import { useCallback, useEffect, useState } from "react"
import IntelligentQueryService from "services/IntelligentQueryService"

export const usePagination = <T,>(initialData: T[], exchangeId: string, pageSize = 50) => {

    const [page, setPage] = useState(1)
    const [data, setData] = useState<T[]>(initialData)
    const [loading, setLoading] = useState(false)
    const [flag, setFlag] = useState(false)
    const smartQueryService = useService(IntelligentQueryService)

    const fetchData = useCallback(async () => {
        if (exchangeId.length > 0) {
            setLoading(true);
            try {
                const data = await smartQueryService.GetQueryResults<T>(exchangeId, (page - 1) * pageSize, pageSize)
                setData(data.data);
                setFlag(data.flag === "1")
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        }
      }, [page, exchangeId, pageSize]);

    useEffect(() => {
        if (exchangeId.length > 0) {
            fetchData()
        }
    }, [exchangeId, page, fetchData])

    return {
        page,
        setPage,
        data, 
        setData,
        flag,
        loading
    }

}