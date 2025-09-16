'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { cn } from '../../utils/tailwindUtils';
import { Button } from './button';
import { Input } from './input';
import useApiMethods from '../../lib/useApiMethods';

// --- Reusable SVG Icons ---

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-400"><path d="m21 21-4.3-4.3" /><circle cx="11" cy="11" r="8" /></svg>
);

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
);

const ExcelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="12" y1="17" x2="8" y2="17" /><line x1="10" y1="9" x2="8" y2="9" /></svg>
);

const PDFIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><path d="M10.4 11.6c.2.8.9 1.4 1.8 1.4.9 0 1.6-.6 1.6-1.4 0-.9-.8-1.4-1.6-1.4H9v4h1.4" /><path d="M15 11h1.5a1.5 1.5 0 0 1 0 3H15v-3z" /><path d="M12 18h-2.5a1.5 1.5 0 0 1 0-3H12v3z" /></svg>
);

const SortIcon = ({ direction }) => {
    if (direction === 'none') {
        return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 ml-2 opacity-30"><path d="m7 15-3 3 3 3" /><path d="m20 9-3-3-3 3" /><path d="M4 18v-6a4 4 0 0 1 4-4h12" /><path d="M17 6v6a4 4 0 0 1-4 4H4" /></svg>;
    }
    if (direction === 'asc') {
        return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 ml-2"><path d="m3 16 4 4 4-4" /><path d="M7 20V4" /><path d="m21 8-4-4-4 4" /><path d="M17 4v16" /></svg>;
    }
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 ml-2"><path d="m3 8 4-4 4 4" /><path d="M7 4v16" /><path d="m21 16-4 4-4-4" /><path d="M17 20V4" /></svg>;
};

const ChevronLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m15 18-6-6 6-6" /></svg>
);

const ChevronRightIcon = ({ className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 ${className}`}><path d="m9 18 6-6-6-6" /></svg>
);

const ChevronsLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" /></svg>
);

const ChevronsRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" /></svg>
);

const EmptyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-brush-cleaning-icon lucide-brush-cleaning"><path d="m16 22-1-4" /><path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" /><path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" /><path d="m8 22 1-4" /></svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
);

// --- Right Sidebar Filter Component ---
export const FilterSidebar = ({
    isOpen,
    onClose,
    filterableColumns,
    tempFilters,
    setTempFilters,
    onApply,
    onClear
}) => {
    return (
        <div
            className={cn(
                "fixed top-0 right-0 h-full w-80 shadow-lg transform transition-transform duration-300 ease-in-out z-50 border-l",
                "bg-white border-gray-200 text-gray-800", // light theme
                "dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100", // dark theme
                isOpen ? "translate-x-0" : "translate-x-full"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold">Filter Data</h3>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
                >
                    <CloseIcon />
                </button>
            </div>

            {/* Content */}
            <div className="p-4 h-[calc(100%-120px)] overflow-y-auto">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                    Filter data by specific columns.
                </p>
                <div className="space-y-4">
                    {filterableColumns.map(({ accessor, Header }) => (
                        <div key={accessor} className="flex flex-col gap-2">
                            <label
                                htmlFor={accessor}
                                className="text-xs font-medium text-gray-700 dark:text-gray-300"
                            >
                                {Header}
                            </label>
                            <Input
                                id={accessor}
                                value={tempFilters[accessor] || ""}
                                onChange={(e) =>
                                    setTempFilters((prev) => ({
                                        ...prev,
                                        [accessor]: e.target.value,
                                    }))
                                }
                                placeholder={`Filter by ${Header}...`}
                                className="h-9 placeholder:text-xs"
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onClear}
                        className="text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                    >
                        Clear All
                    </Button>
                    <Button
                        size="sm"
                        onClick={onApply}
                        className={cn(
                            'bg-sidebar hover:bg-sidebar-primary',
                            'dark:bg-indigo-600 dark:hover:bg-indigo-700',
                            'text-white transition-colors duration-200'
                        )}
                    >
                        Apply Filters
                    </Button>
                </div>
            </div>
        </div>
    );
};

// --- TableHeader Component ---
export const TableHeader = ({
    tableTitle,
    globalFilter,
    setGlobalFilter,
    children,
    filterableColumns,
    columnFilters,
    onColumnFilterChange,
    onApplyFilters,
    onClearFilters,
}) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [tempFilters, setTempFilters] = useState(columnFilters);

    const isFilterActive = useMemo(() => Object.values(columnFilters).some(Boolean), [columnFilters]);

    const handleApply = () => {
        onApplyFilters(tempFilters);
        setSidebarOpen(false);
    };

    const handleClear = () => {
        setTempFilters({});
        onClearFilters();
    };

    useEffect(() => {
        setTempFilters(columnFilters);
    }, [columnFilters]);

    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-t-lg border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                {/* <h2 className="text-xl font-semibold text-gray-800">{tableTitle}</h2> --> Title moved to parent component */}
                <div className="flex md:flex-row items-center gap-2 w-full md:w-auto">
                    {/* Excel Button - Green theme */}
                    <button
                        className="flex items-center justify-center w-9 h-9 rounded-md shadow-sm text-xs font-medium
                   bg-green-50 text-green-700 border border-green-200 
                   hover:bg-green-100 hover:border-green-300 hover:text-green-800
                   transition-colors duration-200
                   dark:bg-green-900/30 dark:text-green-300 dark:border-green-700
                   dark:hover:bg-green-900/50 dark:hover:text-green-200 dark:hover:border-green-600"
                        title="Export to Excel"
                    >
                        <ExcelIcon />
                    </button>

                    {/* PDF Button - Red theme */}
                    <button
                        className="flex items-center justify-center w-9 h-9 rounded-md shadow-sm text-xs font-medium
                   bg-red-50 text-red-700 border border-red-200 
                   hover:bg-red-100 hover:border-red-300 hover:text-red-800
                   transition-colors duration-200
                   dark:bg-red-900/30 dark:text-red-300 dark:border-red-700
                   dark:hover:bg-red-900/50 dark:hover:text-red-200 dark:hover:border-red-600"
                        title="Export to PDF"
                    >
                        <PDFIcon />
                    </button>
                </div>
                <div className="flex md:flex-row items-center gap-2 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon />
                        </div>
                        <input
                            type="text"
                            value={globalFilter || ''}
                            onChange={e => setGlobalFilter(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border rounded-md leading-5 
                            bg-white text-gray-900 placeholder-gray-500 
                            focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-sidebar focus:border-sidebar-primary 
                            sm:text-xs dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600 dark:placeholder-gray-400"
                            placeholder="Search table..."
                        />
                    </div>
                    {filterableColumns.length > 0 && (
                        <>
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="relative flex items-center justify-center w-9 h-9 border rounded-sm shadow-sm 
                                text-xs font-medium 
                                text-gray-700 bg-white hover:bg-gray-50 border-gray-300
                                dark:text-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-600"
                            >
                                <FilterIcon />
                                {isFilterActive && (
                                    <span className="absolute -top-1 -right-1 block h-2.5 w-2.5 rounded-full bg-indigo-600 ring-2 ring-white" />
                                )}
                            </button>

                            <FilterSidebar
                                isOpen={sidebarOpen}
                                onClose={() => setSidebarOpen(false)}
                                filterableColumns={filterableColumns}
                                tempFilters={tempFilters}
                                setTempFilters={setTempFilters}
                                onApply={handleApply}
                                onClear={handleClear}
                            />
                        </>
                    )}
                </div>
            </div>
            {children && <div className="mt-4">{children}</div>}
        </div>
    );
};

// --- DataTable Component (Renamed to Reactable) ---
export const Reactable = ({
    columns,
    data,
    setData,
    setTotalCount,
    tableTitle = "Data",
    renderSubComponent,
    children,
    tableHeight,
    rowSize = 'md',
    onRowClick,
    onRowDoubleClick,
    url,
    serverSide = false,
}) => {
    const [globalFilter, setGlobalFilter] = useState('');
    const [columnFilters, setColumnFilters] = useState({});
    const [sorting, setSorting] = useState({ accessor: '', direction: 'none' });
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [jumpToPage, setJumpToPage] = useState('');
    const [expandedRows, setExpandedRows] = useState({});
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);

    const { fetch } = useApiMethods();
    const filterableColumns = useMemo(() => columns.filter(c => c.filterable), [columns]);

    // Server-side data fetching
    useEffect(() => {
        if (serverSide && url) {
            const fetchData = async () => {
                try {
                    setLoading(true);

                    // Build filters object for API
                    const filters = {
                        search: globalFilter || "",
                        ...columnFilters,
                        column: sorting.accessor || "",
                        sort: sorting.direction !== 'none' ? sorting.direction : "",
                        page_no: pagination.pageIndex + 1,
                        page_size: pagination.pageSize,
                    };

                    // Remove empty filters
                    Object.keys(filters).forEach(key => {
                        if (filters[key] === "" || filters[key] === null || filters[key] === undefined) {
                            delete filters[key];
                        }
                    });

                    const response = await fetch(url, filters);

                    if (response?.data?.result) {
                        setData(response.data.result);
                        setTotalRecords(response.data.total_count || 0);
                        setTotalCount(response.data.total_count || 0);
                    }
                } catch (err) {
                    console.error("Reactable API Error:", err);
                } finally {
                    setLoading(false);
                }
            };

            // Add debounce to prevent too many API calls
            const timeoutId = setTimeout(fetchData, 300);
            return () => clearTimeout(timeoutId);
        }
    }, [
        url,
        serverSide,
        globalFilter,
        columnFilters,
        sorting,
        pagination,
        setData
    ]);

    // Client-side filtering and sorting (for non-serverSide mode)
    const processedData = useMemo(() => {
        if (serverSide) {
            return data; // Use data directly from API when serverSide is true
        }

        let filtered = [...data];

        // Global filter
        if (globalFilter) {
            filtered = filtered.filter(row =>
                columns.some(({ accessor }) => {
                    const value = row[accessor];
                    return String(value).toLowerCase().includes(globalFilter.toLowerCase());
                })
            );
        }

        // Column filters
        Object.entries(columnFilters).forEach(([accessor, filterValue]) => {
            if (filterValue) {
                filtered = filtered.filter(row => {
                    const value = row[accessor];
                    return String(value).toLowerCase().includes(filterValue.toLowerCase());
                });
            }
        });

        // Sorting
        if (sorting.direction !== 'none') {
            filtered = [...filtered].sort((a, b) => {
                const aValue = a[sorting.accessor];
                const bValue = b[sorting.accessor];
                if (aValue < bValue) return sorting.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sorting.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return filtered;
    }, [data, columns, globalFilter, columnFilters, sorting, serverSide]);

    // Calculate page count based on server-side or client-side
    const pageCount = serverSide
        ? Math.ceil(totalRecords / pagination.pageSize)
        : Math.ceil(processedData.length / pagination.pageSize);

    // Get data for current page
    const paginatedData = useMemo(() => {
        if (serverSide) {
            return data; // API already returns paginated data
        }

        const start = pagination.pageIndex * pagination.pageSize;
        const end = start + pagination.pageSize;
        return processedData.slice(start, end);
    }, [processedData, pagination, serverSide, data]);

    const handleSort = (accessor) => {
        setSorting(prev => {
            if (prev.accessor === accessor) {
                if (prev.direction === 'asc') return { accessor, direction: 'desc' };
                if (prev.direction === 'desc') return { accessor, direction: 'none' };
            }
            return { accessor, direction: 'asc' };
        });
    };

    const handleJumpToPage = (e) => {
        e.preventDefault();
        const page = parseInt(jumpToPage, 10);
        if (!isNaN(page) && page > 0 && page <= pageCount) {
            setPagination(p => ({ ...p, pageIndex: page - 1 }));
        }
        setJumpToPage('');
    };

    const handlePageSizeChange = (e) => {
        setPagination(p => ({
            ...p,
            pageSize: Number(e.target.value),
            pageIndex: 0
        }));
    };

    const toggleRow = (index) => {
        setExpandedRows(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const getAlignmentClass = (align) => {
        switch (align) {
            case 'center': return 'text-center';
            case 'right': return 'text-right';
            default: return 'text-left';
        }
    };

    const getRowSizeClass = () => {
        switch (rowSize) {
            case 'sm': return 'py-2';
            case 'md': return 'py-4';
            case 'lg': return 'py-6';
            default: return 'py-4';
        }
    }

    // Reset to first page when filters change (for client-side only)
    useEffect(() => {
        if (!serverSide) {
            setPagination(p => ({ ...p, pageIndex: 0 }));
        }
    }, [globalFilter, columnFilters, sorting, serverSide]);

    return (
        <div className="shadow-lg rounded-lg overflow-hidden border border-gray-200 bg-white flex flex-col">
            <TableHeader
                tableTitle={tableTitle}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                filterableColumns={filterableColumns}
                columnFilters={columnFilters}
                onApplyFilters={setColumnFilters}
                onClearFilters={() => setColumnFilters({})}
            >
                {children}
            </TableHeader>

            {loading && (
                <div className="flex justify-center items-center py-8 bg-white dark:bg-gray-900" style={tableHeight ? { height: tableHeight, overflowY: 'auto' } : {}}>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            )}

            {!loading && (
                <div className="overflow-x-auto bg-white dark:bg-gray-900" style={tableHeight ? { height: tableHeight, overflowY: 'auto' } : {}}>
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                {renderSubComponent && <th className="sticky top-0 z-20 w-12 bg-gray-50 dark:bg-gray-800"></th>}
                                {columns.map(({ accessor, Header, sortable, fixed, align }) => (
                                    <th
                                        key={accessor}
                                        scope="col"
                                        className={cn(
                                            "px-6 py-3 capitalize tracking-wider font-medium text-gray-500 dark:text-gray-300 text-xs sticky top-0 z-2 bg-gray-100 dark:bg-gray-800",
                                            getAlignmentClass(align),
                                            fixed && 'z-20',
                                            fixed && (align === 'right' ? 'right-0' : 'left-0'),
                                            fixed && renderSubComponent && align !== 'right' && 'left-12'
                                        )}
                                    >
                                        {sortable ? (
                                            <button
                                                onClick={() => handleSort(accessor)}
                                                className={cn(
                                                    "flex items-center gap-1 focus:outline-none",
                                                    align === 'center' ? 'mx-auto' : align === 'right' ? 'ml-auto' : 'mr-auto'
                                                )}
                                            >
                                                <span>{Header}</span>
                                                <SortIcon direction={sorting.accessor === accessor ? sorting.direction : 'none'} />
                                            </button>
                                        ) : (
                                            Header
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedData.length > 0 ? (
                                paginatedData.map((row, i) => (
                                    <React.Fragment key={i}>
                                        <tr
                                            className="hover:bg-gray-50 dark:hover:bg-gray-800 group"
                                            onClick={() => onRowClick && onRowClick(row)}
                                            onDoubleClick={() => onRowDoubleClick && onRowDoubleClick(row)}
                                        >
                                            {renderSubComponent && (
                                                <td className="sticky left-0 z-20 bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800 px-6 whitespace-nowrap text-xs text-gray-700 dark:text-gray-300">
                                                    <button onClick={(e) => { e.stopPropagation(); toggleRow(i); }}>
                                                        <ChevronRightIcon className={`transform transition-transform ${expandedRows[i] ? 'rotate-90' : ''}`} />
                                                    </button>
                                                </td>
                                            )}
                                            {columns.map(({ accessor, Cell, fixed, align }) => (
                                                <td
                                                    key={accessor}
                                                    className={cn(
                                                        "px-6 whitespace-nowrap text-xs text-gray-700 dark:text-gray-300",
                                                        getRowSizeClass(),
                                                        getAlignmentClass(align),
                                                        fixed && 'sticky z-10 bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800',
                                                        fixed && (align === 'right' ? 'right-0' : 'left-0'),
                                                        fixed && renderSubComponent && align !== 'right' && 'left-12'
                                                    )}
                                                >
                                                    {Cell ? <Cell value={row[accessor]} row={row} /> : row[accessor]}
                                                </td>
                                            ))}
                                        </tr>
                                        {renderSubComponent && expandedRows[i] && (
                                            <tr className="bg-gray-50 dark:bg-gray-800">
                                                <td colSpan={columns.length + 1} className="p-0">
                                                    {renderSubComponent({ row })}
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={columns.length + (renderSubComponent ? 1 : 0)}
                                        className="text-center py-16"
                                    >
                                        <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                            <EmptyIcon />
                                            <h3 className="mt-4 text-lg font-semibold">No Records Found</h3>
                                            <p className="text-sm">There is no data matching your query.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination Controls */}
            {pageCount > 0 && !loading && (
                <div className="px-4 py-3 flex dark:bg-gray-900 items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                    {/* Mobile Pagination */}
                    <div className="flex-1 flex justify-between sm:hidden">
                        <button
                            onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))}
                            disabled={pagination.pageIndex === 0}
                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-xs font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex + 1 }))}
                            disabled={pagination.pageIndex >= pageCount - 1}
                            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-xs font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>

                    {/* Desktop Pagination */}
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div className="flex items-center gap-x-2">
                            <span className="text-xs text-gray-700 dark:text-gray-300">Rows per page</span>
                            <select
                                value={pagination.pageSize}
                                onChange={handlePageSizeChange}
                                className="block rounded-md border-gray-300 dark:border-gray-600 shadow-md focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 sm:text-xs dark:bg-gray-800 dark:text-gray-100"
                                style={{ padding: '0.3rem 1.5rem 0.3rem 0.5rem' }}
                            >
                                {[10, 20, 50, 100].map(size => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-x-6">
                            <div>
                                <p className="text-xs text-gray-700 dark:text-gray-300">
                                    Page <span className="font-medium">{pagination.pageIndex + 1}</span> of <span className="font-medium">{pageCount}</span>
                                </p>
                            </div>
                            <form onSubmit={handleJumpToPage} className="flex items-center gap-x-2">
                                <label htmlFor="jump-to-page" className="text-xs text-gray-700 dark:text-gray-300">Go to page:</label>
                                <input
                                    id="jump-to-page"
                                    type="number"
                                    value={jumpToPage}
                                    onChange={e => setJumpToPage(e.target.value)}
                                    className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 sm:text-xs dark:bg-gray-800 dark:text-gray-100"
                                    min="1"
                                    max={pageCount}
                                />
                                <button
                                    type="submit"
                                    className="px-3 py-1 border border-gray-300 dark:border-transparent text-xs font-medium rounded-md shadow-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:bg-sidebar-primary dark:hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Go
                                </button>
                            </form>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button
                                    onClick={() => setPagination(p => ({ ...p, pageIndex: 0 }))}
                                    disabled={pagination.pageIndex === 0}
                                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                >
                                    <span className="sr-only">First</span>
                                    <ChevronsLeftIcon />
                                </button>
                                <button
                                    onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))}
                                    disabled={pagination.pageIndex === 0}
                                    className="relative inline-flex items-center px-2 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                >
                                    <span className="sr-only">Previous</span>
                                    <ChevronLeftIcon />
                                </button>
                                <button
                                    onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex + 1 }))}
                                    disabled={pagination.pageIndex >= pageCount - 1}
                                    className="relative inline-flex items-center px-2 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                >
                                    <span className="sr-only">Next</span>
                                    <ChevronRightIcon />
                                </button>
                                <button
                                    onClick={() => setPagination(p => ({ ...p, pageIndex: pageCount - 1 }))}
                                    disabled={pagination.pageIndex >= pageCount - 1}
                                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                >
                                    <span className="sr-only">Last</span>
                                    <ChevronsRightIcon />
                                </button>
                            </nav>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
