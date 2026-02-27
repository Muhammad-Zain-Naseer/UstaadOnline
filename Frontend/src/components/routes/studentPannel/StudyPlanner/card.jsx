export function Card({ children }) {
    return <div className="border rounded-lg p-4 bg-gradient-to-b from-[#5B92F8] to-white">
        {children}
    </div>;
}

export function CardContent({ children }) {
    return <div className="p-2">{children}</div>;
}
