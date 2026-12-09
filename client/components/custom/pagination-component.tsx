"use client";

import { Button } from "@/components/ui/button";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
} from "@/components/ui/pagination";
import { ArrowBigLeftDash, ArrowBigRightDash } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FC } from "react";

interface PaginationProps {
    hasMore: boolean;
}

interface PaginationArrowProps {
    direction: "left" | "right";
    href: string;
    isDisabled: boolean;
}

const PaginationArrow: FC<PaginationArrowProps> = ({
    direction,
    href,
    isDisabled,
}) => {
    const router = useRouter();
    const isLeft = direction === "left";
    const disabledClassName = isDisabled ? "opacity-50 cursor-not-allowed" : "";
    const asdf = "qwe"

    return (
        <Button
            onClick={() => router.push(href)}
            className={`cursor-pointer bg-gray-100 text-gray-500 hover:bg-gray-200 ${disabledClassName}`}
            aria-disabled={isDisabled}
            disabled={isDisabled}
        >
            {isLeft ? <ArrowBigLeftDash /> : <ArrowBigRightDash />}
        </Button>
    );
};

export function PaginationComponent({ hasMore }: Readonly<PaginationProps>) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentPage = Number(searchParams.get("page")) || 1;

    const createPageURL = (pageNumber: number | string) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", pageNumber.toString());
        return `${pathname}?${params.toString()}`;
    };

    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem>
                    <PaginationArrow
                        direction="left"
                        href={createPageURL(currentPage - 1)}
                        isDisabled={currentPage <= 1}
                    />
                </PaginationItem>
                <PaginationItem>
                    <span className="p-2 font-sans font-semibold text-gray-500">
                        Страница {currentPage}
                    </span>
                </PaginationItem>
                <PaginationItem>
                    <PaginationArrow
                        direction="right"
                        href={createPageURL(currentPage + 1)}
                        isDisabled={!hasMore}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
