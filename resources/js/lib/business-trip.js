export const statusTone = {
    DRAFT: 'info',
    DIAJUKAN: 'warning',
    DISETUJUI: 'success',
    DITOLAK: 'danger',
};

export function formatMoney(currency, value) {
    const amount = Number(value ?? 0);

    if (currency === 'USD') {
        return `USD ${amount.toLocaleString('en-US')}`;
    }

    return new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        maximumFractionDigits: 0,
        style: 'currency',
    }).format(amount);
}

export function formatDate(value) {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value));
}

export function calculateBusinessTripPreview(data, cities) {
    const origin = cities.find((city) => String(city.id) === String(data.origin_city_id));
    const destination = cities.find((city) => String(city.id) === String(data.destination_city_id));

    if (!origin || !destination || !data.departure_date || !data.return_date) {
        return null;
    }

    const departure = new Date(`${data.departure_date}T00:00:00`);
    const returned = new Date(`${data.return_date}T00:00:00`);

    if (Number.isNaN(departure.getTime()) || Number.isNaN(returned.getTime()) || returned < departure) {
        return null;
    }

    const durationDays = Math.floor((returned - departure) / 86400000) + 1;
    const distanceKm = distanceInKilometers(origin, destination);
    const { currency, allowancePerDay } = allowanceForTrip(origin, destination, distanceKm);

    return {
        allowance_currency: currency,
        allowance_per_day: allowancePerDay,
        distance_km: distanceKm,
        duration_days: durationDays,
        total_allowance: allowancePerDay * durationDays,
    };
}

function distanceInKilometers(origin, destination) {
    const earthRadius = 6371;
    const latFrom = toRadians(Number(origin.latitude));
    const lonFrom = toRadians(Number(origin.longitude));
    const latTo = toRadians(Number(destination.latitude));
    const lonTo = toRadians(Number(destination.longitude));
    const latDelta = latTo - latFrom;
    const lonDelta = lonTo - lonFrom;

    const angle = 2 * Math.asin(Math.sqrt(
        (Math.sin(latDelta / 2) ** 2) +
        Math.cos(latFrom) * Math.cos(latTo) * (Math.sin(lonDelta / 2) ** 2),
    ));

    return Number((earthRadius * angle).toFixed(2));
}

function allowanceForTrip(origin, destination, distanceKm) {
    if (destination.is_foreign) {
        return { currency: 'USD', allowancePerDay: 50 };
    }

    if (distanceKm <= 60) {
        return { currency: 'IDR', allowancePerDay: 0 };
    }

    if (origin.province === destination.province) {
        return { currency: 'IDR', allowancePerDay: 200000 };
    }

    if (origin.island === destination.island) {
        return { currency: 'IDR', allowancePerDay: 250000 };
    }

    return { currency: 'IDR', allowancePerDay: 300000 };
}

function toRadians(value) {
    return value * (Math.PI / 180);
}
