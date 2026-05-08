<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Exports\CitiesExport;
use App\Exports\Templates\CityTemplateExport;
use App\Http\Requests\Admin\StoreCityRequest;
use App\Http\Requests\Admin\UpdateCityRequest;
use App\Jobs\ImportCitiesFromExcel;
use App\Models\City;
use App\Models\ExcelImport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CityController extends Controller
{
    public function index(Request $request): Response
    {
        $cities = City::query()
            ->when($request->string('search')->isNotEmpty(), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(fn ($query) => $query
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('province', 'like', "%{$search}%")
                    ->orWhere('island', 'like', "%{$search}%")
                );
            })
            ->when($request->filled('province'), fn ($query) => $query->where('province', $request->string('province')))
            ->when($request->filled('island'), fn ($query) => $query->where('island', $request->string('island')))
            ->when($request->filled('is_foreign'), fn ($query) => $query->where('is_foreign', $request->boolean('is_foreign')))
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MasterKota/Index', [
            'cities' => $cities,
            'filters' => $request->only(['search', 'province', 'island', 'is_foreign', 'is_active']),
            'islands' => City::query()
                ->select('island')
                ->distinct()
                ->orderBy('island')
                ->pluck('island'),
            'provinces' => City::query()
                ->select('province')
                ->distinct()
                ->orderBy('province')
                ->pluck('province'),
        ]);
    }

    public function store(StoreCityRequest $request): RedirectResponse
    {
        City::create($request->validated());

        return back()->with('success', 'Kota berhasil dibuat.');
    }

    public function export(): BinaryFileResponse
    {
        return Excel::download(new CitiesExport(), 'master-kota.xlsx');
    }

    public function template(): BinaryFileResponse
    {
        return Excel::download(new CityTemplateExport(), 'template-master-kota.xlsx');
    }

    public function import(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx', 'max:5120'],
        ]);

        $path = $validated['file']->store('imports');
        $import = ExcelImport::create([
            'type' => ExcelImport::TYPE_CITIES,
            'filename' => $validated['file']->getClientOriginalName(),
            'status' => ExcelImport::STATUS_QUEUED,
            'message' => 'Import master kota masuk antrean.',
        ]);

        ImportCitiesFromExcel::dispatch($path, $import->id);

        return back()->with('success', 'Import sedang diproses di background. Refresh halaman untuk melihat data terbaru.');
    }

    public function update(UpdateCityRequest $request, City $city): RedirectResponse
    {
        $city->update($request->validated());

        return back()->with('success', 'Kota berhasil diperbarui.');
    }

    public function destroy(City $city): RedirectResponse
    {
        if ($city->isUsed()) {
            $city->update(['is_active' => false]);

            return back()->with('success', 'Kota sudah digunakan, status diubah menjadi nonaktif.');
        }

        $city->delete();

        return back()->with('success', 'Kota berhasil dihapus.');
    }
}
