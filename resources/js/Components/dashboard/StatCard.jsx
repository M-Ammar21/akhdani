import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';

export default function StatCard({ description, label, value }) {
    return (
        <Card className="min-h-24">
            <CardHeader className="pb-1">
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-xl">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-slate-500">{description}</p>
            </CardContent>
        </Card>
    );
}
