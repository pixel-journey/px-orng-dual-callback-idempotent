#include <eosio/action.hpp>
#include <eosio/crypto.hpp>
#include <eosio/eosio.hpp>
#include <string>
#include <tuple>

using namespace eosio;

/**
 * Educational WAX ORNG (orng.wax) Dual-Callback Idempotency contract.
 *
 * Teaches:
 * - Supporting BOTH legacy receiverand(assoc_id, random_value) AND v3 [[eosio::on_notify("orng.wax::randnotify")]]
 * - Routing both entry points into a SINGLE shared resolve_once() function
 * - Enforcing strict oracle authentication (require_auth("orng.wax"_n) / get_first_receiver() == "orng.wax"_n)
 * - Guaranteeing a pending job resolves AT MOST ONCE (second delivery via the other path is a safe no-op or refusal)
 * - Tracking which callback path resolved the job for observability and RAM cleanup via clearjob()
 *
 * Educational example — not deployed on mainnet and not audited.
 */
CONTRACT px_orng_dual : public contract {
public:
    using contract::contract;

    static constexpr name ORNG_CONTRACT = "orng.wax"_n;

    enum path_t : uint8_t {
        PATH_NONE = 0,
        PATH_RECEIVERAND = 1,
        PATH_RANDNOTIFY = 2,
    };

    struct [[eosio::table]] job_row {
        uint64_t assoc_id = 0;
        name player;
        bool resolved = false;
        uint8_t resolved_via = PATH_NONE;
        checksum256 random_value{};

        uint64_t primary_key() const { return assoc_id; }
    };

    using jobs_table = multi_index<"jobs"_n, job_row>;

    [[eosio::action]]
    void request(uint64_t assoc_id, const name& player, uint64_t signing_value) {
        require_auth(player);
        check(signing_value > 0, "signing_value must be non-zero");

        jobs_table jobs(get_self(), get_self().value);
        check(jobs.find(assoc_id) == jobs.end(), "assoc_id already exists");

        jobs.emplace(player, [&](auto& j) {
            j.assoc_id = assoc_id;
            j.player = player;
            j.resolved = false;
            j.resolved_via = PATH_NONE;
        });

        action(
            permission_level{get_self(), "active"_n},
            ORNG_CONTRACT,
            "requestrand"_n,
            std::make_tuple(assoc_id, signing_value, get_self())
        ).send();
    }

    // Callback path A: legacy/standard inline action from orng.wax.
    [[eosio::action]]
    void receiverand(uint64_t assoc_id, const checksum256& random_value) {
        require_auth(ORNG_CONTRACT);
        resolve_once(assoc_id, random_value, PATH_RECEIVERAND);
    }

    // Callback path B: ORNG v3 notification from orng.wax::randnotify.
    [[eosio::on_notify("orng.wax::randnotify")]]
    void on_randnotify(const name& dapp, uint64_t assoc_id, const checksum256& random_value) {
        check(get_first_receiver() == ORNG_CONTRACT, "unexpected oracle contract");
        if (dapp != get_self()) return;
        resolve_once(assoc_id, random_value, PATH_RANDNOTIFY);
    }

    [[eosio::action]]
    void clearjob(uint64_t assoc_id) {
        jobs_table jobs(get_self(), get_self().value);
        auto it = jobs.find(assoc_id);
        check(it != jobs.end() && it->resolved, "resolved job not found");
        check(has_auth(it->player) || has_auth(get_self()), "missing authority");
        jobs.erase(it);
    }

private:
    void resolve_once(uint64_t assoc_id, const checksum256& random_value, uint8_t via) {
        jobs_table jobs(get_self(), get_self().value);
        auto it = jobs.find(assoc_id);
        check(it != jobs.end(), "unknown assoc_id");
        // Idempotent single-resolution gate: refuse any duplicate callback across either path.
        check(!it->resolved, "job already resolved");

        jobs.modify(it, same_payer, [&](auto& j) {
            j.resolved = true;
            j.resolved_via = via;
            j.random_value = random_value;
        });
    }
};
